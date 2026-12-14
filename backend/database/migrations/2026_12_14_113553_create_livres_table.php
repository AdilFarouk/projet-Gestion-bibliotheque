<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    
    public function up(): void
{
    Schema::create('livres', function (Blueprint $table) {
        $table->id();
        $table->string('titre', 255);
        $table->string('auteur', 150);
        $table->decimal('prix', 10, 2)->unsigned();
        $table->unsignedInteger('quantite');
        $table->timestamps();
    });
}


    
    public function down(): void
    {
        Schema::dropIfExists('livres');
    }
};
