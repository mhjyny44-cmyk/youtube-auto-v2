# قواعد وهوية القناة (Channel Production Guidelines)

تم تحديث واعتماد هذه القواعد لجميع الفيديوهات والمحتوى المنتج في هذا المستودع لضمان التفاعل الحركي البصري الكامل وثبات أسلوب البطل المضيء ومنع الشاشات السوداء والمظلمة:

## 1. الهوية البصرية: أسلوب الكوميك المضيء وثبات البطل (2D Bright Cartoon Stickman)
- **إلغاء الشاشة السوداء والمظلمة بنسبة 100%**: يمنع تماماً خروج أي لقطة مظلمة أو خلفية سوداء (`no dark scenes, no shadows, no night, no black background`). لا يقل حجم الصورة عن 20 كيلوبايت (`> 20KB`).
- **البطل الثابت والأسلوب البصري الموحد**: يُدرج في كل `image_prompt` وصف البطل وأسلوب الكوميك المضيء:
  `2D cartoon stickman comic book illustration style like TeLoPintoFacil, featuring a stickman protagonist with a round white head, red headband, and sleeveless white shirt, thick clean black ink outlines, bright warm vibrant daytime colors, flat cel-shaded cartoon style, clear bright lighting, no dark scenes, no shadows, no night, no black background`.
- **استراحة المحاولات**: وجود استراحة `time.sleep(4)` بين كل صورة وأخرى مع إعادة المحاولة عند اللزوم.

## 2. تنويع حركات الكاميرا الكودية (5 Camera Dynamics) في Video.jsx
- **ممنوع تكرار نفس حركة الكاميرا مرتين متتاليتين**: تتناوب 5 حركات كاميرا كودية عبر المصفوفة (`index % 5`):
  1. **Zoom In**: تقريب ناعم من 1.0 إلى 1.12.
  2. **Zoom Out**: تبعيد كاشف من 1.14 إلى 1.0.
  3. **Pan Left / Right**: تحريك أفقي متوازن مع تكبير 1.08 لمنع الحواف السوداء.
  4. **Impact Punch**: دفعة صدمة سريعة من 1.12 إلى 1.02 في أول 0.25 ثانية.
  5. **Subtle Tilt Drift**: انجراف مائل خفيف بزاوية -1.5 إلى +1.5 درجة.
- **كلمة التأثير المركزية (Center Impact Word)**: تظهر في منتصف الشاشة بلون أصفر/برتقالي وحدود سوداء سميكة تقفز في منتصف اللقطات المهمة.
- **ملصق العنوان الورقي (White Sticker Badge)**: بطاقة الفصل أعلى الشاشة مصممة كملصق ورقي أبيض الحواف مع ظل بارز وأنيق.
- **شخصية الشاص (25% Presence)**: تظهر في يسار الشاشة بنسبة 25% من اللقطات.

## 3. وتيرة اللقطات وتدفق الصوت البشري (0.05s Silence Gap)
- **قص الفراغات**: الفجوة بين المشهد والآخر 0.05 ثانية فقط لضمان إيقاع وثائقي/كرتوني سريع ومثير.
