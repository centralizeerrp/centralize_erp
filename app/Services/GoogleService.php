<?php

namespace App\Services;

use Google\Client;
use Google\Service\Calendar;
use Google\Service\Sheets;

class GoogleService
{
    protected $client;

    public function __construct()
    {
        $this->client = new Client();

        $this->client->setAuthConfig(storage_path('app/google/google-credentials.json'));

        $this->client->setScopes([
            Calendar::CALENDAR,
            Sheets::SPREADSHEETS,
        ]);

        /**
         * DOMAIN-WIDE DELEGATION
         * This line allows the Service Account to impersonate a real user.
         * It fixes the "Service accounts cannot invite attendees" error.
         */
        $this->client->setSubject('info@wah.ph');
    }

    public function calendar()
    {
        return new Calendar($this->client);
    }

    public function sheets()
    {
        return new Sheets($this->client);
    }
}