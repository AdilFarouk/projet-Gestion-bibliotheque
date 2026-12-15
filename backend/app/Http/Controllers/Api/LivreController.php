<?php

namespace App\Http\Controllers\Api;

use App\DTO\CreateLivreDTO;
use App\DTO\UpdateLivreDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\PatchLivreRequest;
use App\Http\Requests\StoreLivreRequest;
use App\Http\Requests\UpdateLivreRequest;
use App\Http\Resources\LivreResource;
use App\Services\LivreService;
use Illuminate\Http\JsonResponse;

class LivreController extends Controller
{
    public function __construct(private readonly LivreService $livreService) {}

    public function index(): JsonResponse
    {
        $livres = $this->livreService->listerTous();
        return LivreResource::collection($livres)->response()->setStatusCode(200);
    }

    public function show(int $id): JsonResponse
    {
        $livre = $this->livreService->trouverParId($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable.'
            ], 404);
        }

        return (new LivreResource($livre))->response()->setStatusCode(200);
    }

    public function store(StoreLivreRequest $request): JsonResponse
    {
        $dto = CreateLivreDTO::fromArray($request->validated());
        $livre = $this->livreService->creer($dto);

        return (new LivreResource($livre))->response()->setStatusCode(201);
    }

    public function update(UpdateLivreRequest $request, int $id): JsonResponse
    {
        $livre = $this->livreService->trouverParId($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable.'
            ], 404);
        }

        $dto = UpdateLivreDTO::fromArray($request->validated());
        $livreModifie = $this->livreService->mettreAJour($livre, $dto);

        return (new LivreResource($livreModifie))->response()->setStatusCode(200);
    }

    public function patch(PatchLivreRequest $request, int $id): JsonResponse
    {
        $livre = $this->livreService->trouverParId($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable.'
            ], 404);
        }

        $dto = UpdateLivreDTO::fromArray($request->validated());
        $livreModifie = $this->livreService->mettreAJour($livre, $dto);

        return (new LivreResource($livreModifie))->response()->setStatusCode(200);
    }

    public function destroy(int $id): JsonResponse
    {
        $livre = $this->livreService->trouverParId($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable.'
            ], 404);
        }

        $this->livreService->supprimer($livre);

        return response()->json([
            'message' => 'Livre supprimé avec succès.'
        ], 200);
    }
}
