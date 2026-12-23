# قاب اصلی برنامه و رابط کاربری

> سند مرجع Shell، اجزای UI، ناوبری، Resize و رفتار واکنش‌گرا. [مرکز مستندات](../README.md).

## اجزای اصلی

- Header: src/header/index.html
- منوی چپ و راست: src/left-menu/index.html و src/right-menu/index.html
- Editor و تب‌ها: src/editor/index.html
- Preview: src/code-preview/index.html
- Settings: src/settings/index.html
- Footer: src/footer/index.html
- اسکلت و محل ادغام: src/app-shell.html

کامپوننت‌ها در زمان Build داخل Shell ادغام می‌شوند؛ فایل‌های مستقل آن‌ها مرجع تغییرات UI هستند.

## هندسه و رفتار پایه

مقادیر پیش‌فرض در src/styles/app.css:

| ویژگی | مقدار پیش‌فرض |
|---|---:|
| ارتفاع Header | 60px |
| ارتفاع Footer | 56px |
| عرض Rail منوی چپ/راست | 56px |
| عرض باز هر Sidebar | 240px |
| حداقل/حداکثر عرض Sidebar | 200px / 560px |
| عرض Divider بخش اصلی | 12px |
| نسبت اولیه Editor/Preview | 50/50 |
| محدوده نسبت Split | 15% تا 85% |
| حداقل عرض ناحیه مرکزی | 200px |

وقتی هر دو Sidebar باز هستند، reconcileSidebarWidths عرض‌ها را در بودجه موجود تنظیم می‌کند تا فضای مرکزی حداقل حفظ شود. اندازه‌ها در LocalStorage ذخیره می‌شوند؛ جزئیات کلیدها در [State و Persistence](07-ACTIONS-STATE-AND-PERSISTENCE.fa.md) آمده است.

## رفتار Sidebar

- هر منو در حالت Rail جمع‌شده شروع می‌شود.
- Hover ماوس در دسکتاپ منو را موقتاً باز می‌کند؛ خروج Pointer پس از تأخیر آن را می‌بندد، مگر Pin شده باشد.
- کلیک Toggle منو را Pin/Unpin می‌کند.
- Resizer از Pointer و صفحه‌کلید پشتیبانی می‌کند؛ Double-click عرض پیش‌فرض را برمی‌گرداند.
- ArrowLeft/ArrowRight جهت منوی راست را با جهت فیزیکی Resize تطبیق می‌دهند؛ Home/End به حداقل/حداکثر می‌روند.
- Escape منوی باز را می‌بندد و Focus را به Toggle مربوط برمی‌گرداند.
- در عرض حداکثر 768px، لمس بیرون Sidebar منوهای باز را می‌بندد.
- عرض Sidebarها هنگام باز بودن هم‌زمان محدود و تعدیل می‌شود.

پیاده‌سازی اصلی در src/scripts/actions/ui-actions.js است.

## Editor و Preview Split

Divider اصلی بین Editor و Preview با Pointer و صفحه‌کلید قابل تغییر است. نسبت در بازه 15% تا 85% محدود و پس از پایان تعامل ذخیره می‌شود. Double-click نسبت پیش‌فرض 50% را بازمی‌گرداند.

در عرض حداکثر 640px، Editor و Preview عمودی Stack می‌شوند و صفحه اصلی اسکرول عمودی می‌گیرد. Divider دسکتاپ در این حالت پنهان می‌شود. تست‌های WO-017 و WO-018 رفتار موبایل و دسترسی به پایین Preview را پوشش داده‌اند.

## Header، Toolbar و Footer

- Header action strip قابلیت اسکرول افقی مستقل دارد.
- در عرض حداکثر 900px برچسب‌های دکمه Header پنهان می‌شوند.
- در عرض حداکثر 768px فاصله‌های Header فشرده‌تر می‌شوند؛ در عرض حداکثر 640px برند کوچک‌تر می‌شود.
- Editor toolbar نیز اسکرول افقی دارد؛ Undo در ابتدای نوار، Redo در انتها و کنترل‌های میانی در گروه مرکزی قرار دارند.
- در عرض حداکثر 640px، لینک‌های Footer پنهان می‌شوند.
- کنترل‌های فقط‌آیکونی باید نام قابل دسترس aria-label یا title داشته باشند.

## وضعیت فعلی کنترل‌ها

| کنترل | وضعیت سورس |
|---|---|
| Header Clear | فعال؛ از UI Action تأیید پاک‌سازی را اجرا می‌کند |
| Header Settings | فعال؛ Settings view را باز می‌کند |
| Header Search | دکمه موجود است، اما Handler مشخصی ندارد |
| Header Help | دکمه موجود است، اما Handler ندارد |
| Editor Undo/Redo | فعال؛ به History سند فعال متصل است |
| Editor Clear | فعال؛ پاک‌سازی تب جاری/همه تب‌ها با تأیید |
| Editor Search | فعال؛ Search Panel داخلی CodeMirror را باز/بسته می‌کند |
| Format Document | فعال؛ سند تب جاری را فرمت می‌کند |
| Download / Import / Reset | فعال؛ در Actionهای Project/File |
| Preview Refresh / Run / Copy / Share / Fullscreen | کنترل‌ها در Markup وجود دارند؛ Handler اجرایی مشاهده نشد |
| Settings navigation و Back to Editor | فعال |
| Projects/Analytics/Reports/Messages/Notifications و Helpهای منو | لینک/نمای placeholder؛ گردش‌کار کامل ندارند |

وجود کنترل در Markup به معنی عملکرد فعال نیست. برای تغییر رفتار یا ظاهر این کنترل‌ها Work Order مستقل لازم است.

## ناوبری و دسترس‌پذیری

- تب‌های HTML/CSS/JS با ArrowLeft/ArrowRight/Home/End حرکت می‌کنند.
- aria-selected و tabIndex تب فعال به‌روزرسانی می‌شود.
- تغییر View بین Editor و Settings با hidden و aria-hidden اعمال می‌شود.
- Sidebar Toggle مقدار aria-expanded و aria-label را تغییر می‌دهد.
- Resizerها از نقش separator و مقادیر aria-valuemin/max/now/text استفاده می‌کنند.
- وضعیت دسترس‌پذیری Rail بسته، Focus داخل Sidebar و تجربه Screen Reader هنوز نیازمند بازبینی واقعی است.

## قواعد تغییر UI

1. بدون تأیید کاربر، ترتیب، اندازه، موقعیت، فاصله، رنگ و چیدمان اجزا تغییر نکند.
2. استاندارد آیکون‌های قابل مشاهده Lucide است؛ از آیکون هم‌معنا و موجود استفاده شود و کتابخانه‌های نامرتبط/Emoji با آن ترکیب نشوند.
3. آیکون فقط‌نمایشی باید aria-label یا title معنادار داشته باشد؛ تغییر آیکون نباید هندسه یا برچسب کنترل را بدون درخواست تغییر دهد.
4. از اضافه کردن کنترل جدید برای دور زدن محدودیت پیاده‌سازی خودداری شود.
5. تمام متن‌های UI انگلیسی بمانند.
6. هر تغییر واکنش‌گرا باید در Web و Standalone و اندازه‌های دسکتاپ/تبلت/موبایل بررسی شود.
7. رفتار صفحه‌کلید، Pointer، Touch و Focus جداگانه تست شوند.

## فایل‌های اصلی و کارهای باز

منابع اصلی: src/app-shell.html، کامپوننت‌های زیر src/، src/styles/app.css و src/scripts/actions/ui-actions.js.

Playwright شامل viewportهای 1440×900، 1280×800، 768×1024 و 390×844 است؛ suite فعلی در سورس باید دوباره در CI اجرا شود تا تست‌های تازه و تغییرات بعدی تأیید شوند. WO-015 تأیید Screenshot baseline و بررسی انسانی موبایل را باز نگه می‌دارد. WO-005 تأیید میان‌برها روی سیستم‌عامل/مرورگر هدف را لازم می‌داند. بررسی Focus/ARIA و Screen Reader کامل تلقی نشده است.
