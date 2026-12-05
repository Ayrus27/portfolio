<?php

$tmpViewsPath = getenv('VIEW_COMPILED_PATH') ?: '/tmp/views';
if (! is_dir($tmpViewsPath)) {
    @mkdir($tmpViewsPath, 0755, true);
}

require __DIR__ . '/../public/index.php';
