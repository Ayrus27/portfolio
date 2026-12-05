<?php

namespace App\Console\Commands;

use App\Models\Comment;
use App\Services\FirebasePortfolioRepository;
use App\Support\PortfolioSeedData;
use Illuminate\Console\Command;
use Throwable;

class SeedFirebasePortfolioCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'firebase:seed {--with-mysql-comments : Salin komentar terlihat dari MySQL ke Firebase jika belum ada}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Isi node projects, certificates, dan achievements di Firebase Realtime Database';

    public function handle(FirebasePortfolioRepository $repository): int
    {
        $projects = PortfolioSeedData::projects();
        $certificates = PortfolioSeedData::certificates();
        $achievements = PortfolioSeedData::achievements();

        $repository->seedCatalog($projects, $certificates, $achievements);

        $this->info(sprintf(
            'Berhasil menulis %d proyek, %d sertifikat, dan %d pencapaian ke Firebase Realtime Database.',
            count($projects),
            count($certificates),
            count($achievements),
        ));

        if ($this->option('with-mysql-comments')) {
            try {
                $existingComments = $repository->getVisibleComments();
                $existingIds = [];
                $existingSignatures = [];
                foreach ($existingComments as $item) {
                    $existingIds[(int) $item['id']] = true;
                    $existingSignatures[mb_strtolower(trim($item['author_name'] . '|' . $item['body']))] = true;
                }

                $mysqlComments = Comment::query()
                    ->where('is_visible', true)
                    ->orderBy('id')
                    ->get();

                $migrated = 0;
                foreach ($mysqlComments as $comment) {
                    $sig = mb_strtolower(trim($comment->author_name . '|' . $comment->body));
                    if (isset($existingIds[$comment->id]) || isset($existingSignatures[$sig])) {
                        continue;
                    }

                    $repository->createComment([
                        'id' => $comment->id,
                        'author_name' => $comment->author_name,
                        'body' => $comment->body,
                        'avatar_path' => $comment->avatar_path,
                        'is_owner' => $comment->is_owner,
                        'is_visible' => $comment->is_visible,
                        'ip_address' => $comment->ip_address,
                        'created_at' => $comment->created_at?->toIso8601String(),
                    ]);
                    $migrated++;
                }

                $this->info(sprintf('Berhasil menyalin %d komentar dari MySQL ke Firebase.', $migrated));
            } catch (Throwable $exception) {
                $this->warn('Gagal membaca komentar dari MySQL: ' . $exception->getMessage());
            }
        }

        return self::SUCCESS;
    }
}
