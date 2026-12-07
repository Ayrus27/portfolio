<?php

namespace Tests\Support;

use GuzzleHttp\Client;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Promise\Create;
use GuzzleHttp\Promise\PromiseInterface;
use GuzzleHttp\Psr7\Response;
use GuzzleHttp\Psr7\Uri;
use Illuminate\Contracts\Foundation\Application;
use Kreait\Firebase\Contract\Database as DatabaseContract;
use Kreait\Firebase\Database;
use Kreait\Firebase\Database\ApiClient;
use Kreait\Firebase\Database\UrlBuilder;
use Kreait\Firebase\Exception\DatabaseApiExceptionConverter;
use Kreait\Firebase\Http\ErrorResponseParser;
use Psr\Http\Message\RequestInterface;

class InMemoryFirebaseDatabase
{
    /** @var array<string, mixed> */
    private array $store = [];

    private int $pushCounter = 0;

    public static function bind(Application $app, string $databaseUrl = 'https://portfolio-da88f-default-rtdb.firebaseio.com'): self
    {
        $instance = new self();

        $handler = static function (RequestInterface $request) use ($instance): PromiseInterface {
            $method = strtoupper($request->getMethod());
            $path = trim($request->getUri()->getPath(), '/');
            $body = (string) $request->getBody();
            $decoded = $body !== '' ? json_decode($body, true) : null;

            $responsePayload = match ($method) {
                'GET' => $instance->get($path),
                'PUT' => $instance->put($path, $decoded),
                'PATCH' => $instance->patch($path, is_array($decoded) ? $decoded : []),
                'POST' => $instance->push($path, $decoded),
                'DELETE' => $instance->delete($path),
                default => null,
            };

            return Create::promiseFor(new Response(
                200,
                ['Content-Type' => 'application/json'],
                json_encode($responsePayload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ));
        };

        $apiClient = new ApiClient(
            new Client(['handler' => HandlerStack::create($handler)]),
            UrlBuilder::create($databaseUrl),
            new DatabaseApiExceptionConverter(new ErrorResponseParser()),
        );

        $database = new Database(new Uri($databaseUrl), $apiClient);
        $app->instance(DatabaseContract::class, $database);
        $app->instance('firebase.database', $database);

        return $instance;
    }

    public function get(string $path): mixed
    {
        $segments = $this->segments($path);
        if ($segments === []) {
            return $this->store === [] ? null : $this->store;
        }

        $cursor = $this->store;
        foreach ($segments as $segment) {
            if (! is_array($cursor) || ! array_key_exists($segment, $cursor)) {
                return null;
            }
            $cursor = $cursor[$segment];
        }

        return $cursor;
    }

    public function set(string $path, mixed $value): void
    {
        $this->put($path, $value);
    }

    /**
     * @return array<string, mixed>
     */
    public function all(): array
    {
        return $this->store;
    }

    private function put(string $path, mixed $value): mixed
    {
        $normalized = $this->stripNulls($value);
        $segments = $this->segments($path);

        if ($segments === []) {
            $this->store = is_array($normalized) ? $normalized : [];

            return $normalized;
        }

        if ($normalized === null) {
            return $this->delete($path);
        }

        $cursor = &$this->store;
        $lastIndex = count($segments) - 1;

        foreach ($segments as $index => $segment) {
            if ($index === $lastIndex) {
                $cursor[$segment] = $normalized;
            } else {
                if (! isset($cursor[$segment]) || ! is_array($cursor[$segment])) {
                    $cursor[$segment] = [];
                }
                $cursor = &$cursor[$segment];
            }
        }

        return $normalized;
    }

    /**
     * @param array<string, mixed> $values
     */
    private function patch(string $path, array $values): mixed
    {
        $existing = $this->get($path);
        $base = is_array($existing) ? $existing : [];

        foreach ($values as $key => $val) {
            $cleaned = $this->stripNulls($val);
            if ($cleaned === null) {
                unset($base[$key]);
            } else {
                $base[$key] = $cleaned;
            }
        }

        return $this->put($path, $base);
    }

    /**
     * @return array{name: string}
     */
    private function push(string $path, mixed $value): array
    {
        $this->pushCounter++;
        $key = '-push_' . $this->pushCounter;
        $targetPath = $path === '' ? $key : "{$path}/{$key}";
        $this->put($targetPath, $value);

        return ['name' => $key];
    }

    private function delete(string $path): null
    {
        $segments = $this->segments($path);
        if ($segments === []) {
            $this->store = [];

            return null;
        }

        $cursor = &$this->store;
        $lastIndex = count($segments) - 1;

        foreach ($segments as $index => $segment) {
            if (! is_array($cursor) || ! array_key_exists($segment, $cursor)) {
                return null;
            }

            if ($index === $lastIndex) {
                unset($cursor[$segment]);
            } else {
                $cursor = &$cursor[$segment];
            }
        }

        return null;
    }

    /**
     * @return list<string>
     */
    private function segments(string $path): array
    {
        $trimmed = trim($path, '/');
        if ($trimmed === '') {
            return [];
        }

        return array_values(array_filter(explode('/', $trimmed), static fn (string $part): bool => $part !== ''));
    }

    private function stripNulls(mixed $value): mixed
    {
        if (! is_array($value)) {
            return $value;
        }

        $clean = [];
        foreach ($value as $key => $item) {
            $processed = $this->stripNulls($item);
            if ($processed !== null) {
                $clean[$key] = $processed;
            }
        }

        return $clean === [] ? null : $clean;
    }
}
