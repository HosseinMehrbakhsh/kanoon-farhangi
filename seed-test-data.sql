WITH inserted_clubs AS (
    INSERT INTO clubs (
        title, title_en, main_img, mini_about, about, gallery, foundation, members, admin
    )
    VALUES
        (
            'هنر و رسانه',
            'art',
            '/kanoon-farhangi/images/clubs/art/main.png',
            'عکاسی، گرافیک، تولید محتوا و رسانه‌های نوین',
            'کانون هنر و رسانه فضایی برای دانشجویان علاقه‌مند به هنرهای تجسمی، عکاسی، طراحی گرافیک و تولید محتوای دیجیتال است. اعضای این کانون با شرکت در کارگاه‌های آموزشی و فعالیت‌های گروهی، مهارت‌های هنری خود را تقویت می‌کنند و آثارشان را در نمایشگاه‌ها و رسانه‌های دانشگاه به نمایش می‌گذارند.',
            ARRAY[
                '/kanoon-farhangi/images/clubs/art/akkasi/1.webp',
                '/kanoon-farhangi/images/clubs/art/graphic/1.webp'
            ]::text[],
            '1401/04/04',
            24,
            'آقای احمدی'
        ),
        (
            'قرآن و عترت',
            'quran',
            '/kanoon-farhangi/images/clubs/quran/main.png',
            'جلسات قرآنی، تدبر، تفسیر و محافل معنوی',
            'کانون قرآن و عترت با هدف ترویج فرهنگ قرآنی و آشنایی بیشتر دانشجویان با معارف اسلامی فعالیت می‌کند. برگزاری جلسات تدبر در قرآن، محافل انس با قرآن، مسابقات فرهنگی و نشست‌های گفت‌وگو از جمله برنامه‌های این کانون است.',
            ARRAY[
                '/kanoon-farhangi/images/clubs/quran/recitation/1.webp',
                '/kanoon-farhangi/images/clubs/quran/session/1.webp'
            ]::text[],
            '1399/08/20',
            38,
            'خانم موسوی'
        )
    RETURNING id, title_en
), activity_data (
    title_en, title, title_en_activity, main_img, date, about, imgs, video, location, participants
) AS (
    VALUES
        (
            'art',
            'کارگاه عکاسی',
            'photography',
            '/kanoon-farhangi/images/clubs/art/photography/main.png',
            '1405/06/01',
            'در این کارگاه دانشجویان با اصول ترکیب‌بندی، نورپردازی و ثبت تصاویر خلاقانه آشنا شدند. شرکت‌کنندگان در بخش عملی، از محیط دانشگاه عکاسی کردند و آثار خود را برای بررسی و دریافت بازخورد ارائه دادند.',
            ARRAY[
                '/kanoon-farhangi/images/clubs/art/photography/1.webp',
                '/kanoon-farhangi/images/clubs/art/photography/2.webp',
                '/kanoon-farhangi/images/clubs/art/photography/3.webp'
            ]::text[],
            'https://www.aparat.com/video/video/embed/videohash/wdabl77/vt/frame?muted=true',
            'سالن اجتماعات دانشگاه آزاد اسلامی قم، پردیسان',
            29
        ),
        (
            'art',
            'کارگاه طراحی پوستر',
            'poster_design',
            '/kanoon-farhangi/images/clubs/art/poster_design/main.png',
            '1405/06/15',
            'این کارگاه با هدف آشنایی دانشجویان با اصول طراحی پوستر، انتخاب رنگ و چیدمان عناصر بصری برگزار شد. شرکت‌کنندگان در پایان برنامه، پوسترهایی با موضوع فعالیت‌های فرهنگی دانشگاه طراحی کردند.',
            ARRAY[
                '/kanoon-farhangi/images/clubs/art/poster_design/1.webp',
                '/kanoon-farhangi/images/clubs/art/poster_design/2.webp'
            ]::text[],
            'https://www.aparat.com/video/video/embed/videohash/wdabl77/vt/frame?muted=true',
            'کارگاه هنر دانشگاه آزاد اسلامی قم',
            18
        ),
        (
            'quran',
            'محفل انس با قرآن',
            'quran_recitation',
            '/kanoon-farhangi/images/clubs/quran/recitation/main.png',
            '1405/07/10',
            'این محفل با حضور دانشجویان و علاقه‌مندان به تلاوت قرآن برگزار شد. برنامه شامل تلاوت آیاتی از قرآن کریم، توضیح نکات تدبری و گفت‌وگوی دوستانه درباره مفاهیم آیات بود.',
            ARRAY[
                '/kanoon-farhangi/images/clubs/quran/recitation/1.webp',
                '/kanoon-farhangi/images/clubs/quran/recitation/2.webp'
            ]::text[],
            'https://www.aparat.com/video/video/embed/videohash/wdabl77/vt/frame?muted=true',
            'نمازخانه دانشگاه آزاد اسلامی قم',
            46
        ),
        (
            'quran',
            'نشست تدبر در قرآن',
            'quran_reflection',
            '/kanoon-farhangi/images/clubs/quran/reflection/main.png',
            '1405/07/20',
            'در این نشست، دانشجویان با راهنمایی مدرس جلسه به بررسی مفاهیم اخلاقی و اجتماعی چند آیه پرداختند و درباره کاربرد آموزه‌های قرآنی در زندگی روزمره گفت‌وگو کردند.',
            ARRAY[
                '/kanoon-farhangi/images/clubs/quran/reflection/1.webp',
                '/kanoon-farhangi/images/clubs/quran/reflection/2.webp'
            ]::text[],
            'https://www.aparat.com/video/video/embed/videohash/wdabl77/vt/frame?muted=true',
            'سالن جلسات فرهنگی دانشگاه',
            22
        )
)
INSERT INTO activities (
    club_id, title, title_en, main_img, date, about, imgs, video, location, participants
)
SELECT
    inserted_clubs.id,
    activity_data.title,
    activity_data.title_en_activity,
    activity_data.main_img,
    activity_data.date,
    activity_data.about,
    activity_data.imgs,
    activity_data.video,
    activity_data.location,
    activity_data.participants
FROM activity_data
JOIN inserted_clubs ON inserted_clubs.title_en = activity_data.title_en;
