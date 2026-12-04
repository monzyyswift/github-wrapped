<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Represents user-friendly errors when querying the GitHub API.
 */
class GithubApiException extends RuntimeException
{
    public function __construct(
        string $message,
        public readonly int $statusCode = 500,
        public readonly string $errorType = 'api_error',
    ) {
        parent::__construct($message, $statusCode);
    }

    public static function notFound(string $username): self
    {
        return new self(
            message: "Username \"{$username}\" nggak ketemu di GitHub. Coba cek lagi ejaannya, ya!",
            statusCode: 404,
            errorType: 'not_found',
        );
    }

    public static function rateLimited(): self
    {
        return new self(
            message: 'GitHub lagi membatasi permintaan nih (rate limit). Coba lagi beberapa menit lagi, ya!',
            statusCode: 429,
            errorType: 'rate_limit',
        );
    }

    public static function unavailable(): self
    {
        return new self(
            message: 'Lagi ada gangguan saat menghubungi GitHub. Coba sebentar lagi, ya!',
            statusCode: 503,
            errorType: 'unavailable',
        );
    }
}
