<?php

$directories = [
    getenv('VIEW_COMPILED_PATH') ?: '/tmp/views',
    '/tmp/storage/app/public',
    '/tmp/storage/framework/cache/data',
    '/tmp/storage/framework/sessions',
    '/tmp/storage/framework/views',
    '/tmp/storage/logs',
];

foreach ($directories as $directory) {
    if (! is_dir($directory)) {
        @mkdir($directory, 0755, true);
    }
}

$publicIndex = realpath(__DIR__ . '/../public/index.php') ?: (__DIR__ . '/../public/index.php');
$_SERVER['SCRIPT_FILENAME'] = $publicIndex;
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';
unset($_SERVER['ORIG_SCRIPT_NAME']);

require $publicIndex;
