<?php

namespace App\Enums;

enum TransferType: string
{
    case Send = 'send';
    case Request = 'request';
}
