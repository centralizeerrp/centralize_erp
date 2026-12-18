Changes Made on the system

---------------------------------------------------------------------------------
Feb 14 2026 - John Clyde Wylie T. Taruc

Removed:
items.create.blade.php
items.edit.blade.php
Categories from sidebar
Out of stock from sidebar

New Files:
components.item-edit-modal.blade.php (this is a modal/pop up for editing items)
components.item-create-modal.blade.php (this is a modal/pop up for creating items)

Updates/Changes:
items.dashboard.blade.php
    • new pop up for success when approving/rejecting "Pending Item Approval" & "Low on Stock"
    • pop ups for buttons

To be fixed:
When employee/staff role was logged in the user can still see the dashboard (check components.sidebar.blade.php & components.sidebar-dashboard.blade.php)
Advanced Filter does not work on items.dashboard.blade.php

Note:
Check item controller if you want to integrate pending accounts on db because it shows a dummy pending account count (line:66)
---------------------------------------------------------------------------------
Feb 16 2026 - Ron Ivhan S. Lobo

Updated Request Item, can  now request multiple items at once.
---------------------------------------------------------------------------------
Feb 18 2026 - John Clyde Wylie T. Taruc

Commbining sidebar.blade.php and sidebar-dashboard.blade.php (redundant file)

Removed:
Toggle sidebar

Fixed:
Pending Item Approval (Modal not closing every action only when it reaches 0)

New:
items.employee.blade.php (Archive button, add new role)
items.dashboard.blade.php (Radio btn Non-Consumable, Consumable and Non-Requestable)
    Value:
    Non-Consumable = 0
    Consumable = 1
    Non-Requestable = 2

Bugs:
Can create new item even if it already exists
---------------------------------------------------------------------------------
THINGS TO INSTALL AFTER CLONING:

composer install
composer require tecnickcom/tcpdf
composer require phpoffice/phpword

FILE TO CREATE

.env

if not working try (in order for composer require phpoffice/phpword to work)
composer config --global process-timeout 120
composer clear-cache
composer require phpoffice/phpword

if still not working try
composer require phpoffice/phpword -vvv

**IF STILL NOT working
composer config -g repo.packagist composer https://mirrors.cloud.tencent.com/composer/
composer require phpoffice/phpword
composer config -g --unset repo.packagist
------------------------------------------------