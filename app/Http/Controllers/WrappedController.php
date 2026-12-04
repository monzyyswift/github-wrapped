<?php

namespace App\Http\Controllers;

use App\Exceptions\GithubApiException;
use App\Services\GithubService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class WrappedController extends Controller
{
    private const USERNAME_REGEX = '/^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/';

    public function __construct(
        private readonly GithubService $githubService,
    ) {}

    public function index(): Response
    {
        return Inertia::render('home');
    }

    public function generate(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'username' => [
                'required',
                'string',
                'max:39',
                'regex:'.self::USERNAME_REGEX,
            ],
        ], [
            'username.required' => 'Isi dulu username GitHub-mu, ya!',
            'username.max' => 'Username GitHub maksimal 39 karakter.',
            'username.regex' => 'Format username GitHub kurang pas. Pakai huruf, angka, atau tanda hubung (-) aja ya.',
        ]);

        return redirect()->route('wrapped.show', [
            'username' => trim($validated['username']),
        ]);
    }

    public function show(Request $request, string $username): Response|HttpResponse
    {
        $cleanUsername = trim($username);

        if (! preg_match(self::USERNAME_REGEX, $cleanUsername)) {
            return Inertia::render('wrapped', [
                'username' => $cleanUsername,
                'wrapped' => null,
                'error' => [
                    'message' => 'Format username GitHub kurang pas. Coba cek lagi ejaannya, ya!',
                    'type' => 'invalid_username',
                    'status' => 422,
                ],
            ])->toResponse($request)->setStatusCode(422);
        }

        try {
            $wrapped = $this->githubService->getWrapped($cleanUsername);

            return Inertia::render('wrapped', [
                'username' => $cleanUsername,
                'wrapped' => $wrapped,
                'error' => null,
            ]);
        } catch (GithubApiException $exception) {
            return Inertia::render('wrapped', [
                'username' => $cleanUsername,
                'wrapped' => null,
                'error' => [
                    'message' => $exception->getMessage(),
                    'type' => $exception->errorType,
                    'status' => $exception->statusCode,
                ],
            ])->toResponse($request)->setStatusCode($exception->statusCode);
        }
    }
}
