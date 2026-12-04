<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Pesan Kontak Baru AyrusDev</title>
</head>
<body style="font-family: sans-serif; color: #171A19; background-color: #F7F6F2; padding: 24px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #C9C5BA; border-radius: 12px; padding: 24px;">
        <h1 style="font-size: 18px; margin: 0 0 16px;">Pesan Kontak Baru : AyrusDev</h1>
        <p style="margin: 0 0 8px;"><strong>Nama:</strong> {{ $contactMessage->name }}</p>
        <p style="margin: 0 0 16px;"><strong>Email:</strong> {{ $contactMessage->email }}</p>
        <div style="padding: 16px; background-color: #F1EFE9; border-radius: 8px; white-space: pre-wrap;">{{ $contactMessage->message }}</div>
        <p style="margin: 16px 0 0; font-size: 12px; color: #4C5350;">
            Dikirim pada {{ $contactMessage->created_at?->format('d M Y H:i') }} WIB
        </p>
    </div>
</body>
</html>
