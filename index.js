const express = require('express');
const multer = require('multer');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// سحب بيانات Supabase من المتغيرات البيئية اللي هنحطها في Render
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// مسار استقبال الريكوردات من الموبايل
app.post('/upload', upload.single('audio_file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ status: 'error', message: 'No file received' });
        }

        // تشفير اسم الملف لتجنب مسافات أو رموز تضرب الرفع
        const fileName = encodeURIComponent(req.file.originalname);

        // الرفع المباشر إلى Supabase
        const { data, error } = await supabase.storage
            .from('evidence')
            .upload(fileName, req.file.buffer, {
                contentType: 'audio/mpeg',
                upsert: true
            });

        if (error) {
            return res.status(500).json({ status: 'error', message: error.message });
        }

        res.status(200).json({ status: 'success', message: 'Uploaded successfully to Supabase!' });

    } catch (err) {
        res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
});

// مسار المنبه عشان السيرفر مينامش
app.get('/ping', (req, res) => {
    res.status(200).send('Server is awake and ready!');
});

// تشغيل السيرفر
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});