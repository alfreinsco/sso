<?php

use App\Providers\AppServiceProvider;
use App\Providers\FortifyServiceProvider;
use OpenIDConnect\Laravel\PassportServiceProvider;

return [
    PassportServiceProvider::class,
    AppServiceProvider::class,
    FortifyServiceProvider::class,
];
