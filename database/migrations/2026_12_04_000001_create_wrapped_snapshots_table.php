<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wrapped_snapshots', function (Blueprint $table) {
            $table->id();
            $table->string('username')->index();
            $table->unsignedSmallInteger('year')->index();
            $table->json('payload');
            $table->timestamp('fetched_at');
            $table->timestamps();

            $table->unique(['username', 'year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wrapped_snapshots');
    }
};
