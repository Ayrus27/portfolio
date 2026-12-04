<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'author_name' => ['required', 'string', 'min:2', 'max:80'],
            'body' => ['required', 'string', 'min:3', 'max:1000'],
            'avatar' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'website' => ['nullable', 'max:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'author_name.required' => 'Nama pengirim wajib diisi.',
            'author_name.min' => 'Nama minimal 2 karakter.',
            'author_name.max' => 'Nama maksimal 80 karakter.',
            'body.required' => 'Isi komentar wajib diisi.',
            'body.min' => 'Komentar minimal 3 karakter.',
            'body.max' => 'Komentar maksimal 1000 karakter.',
            'avatar.file' => 'Foto profil harus berupa berkas gambar yang valid.',
            'avatar.mimes' => 'Foto profil harus berformat JPG, PNG, atau WebP.',
            'avatar.max' => 'Ukuran foto profil maksimal 5 MB.',
            'website.max' => 'Permintaan tidak valid.',
        ];
    }
}
