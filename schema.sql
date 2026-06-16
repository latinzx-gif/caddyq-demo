-- =======================================================
-- CaddyQ Supabase PostgreSQL Database Schema
-- นำชุดคำสั่งทั้งหมดด้านล่างนี้ไปรันใน SQL Editor ของ Supabase
-- เพื่อสร้างฐานข้อมูลและตารางต่างๆ สำหรับใช้งานจริง
-- =======================================================

-- 1. ตารางข้อมูลแคดดี้ (Caddies Table)
CREATE TABLE IF NOT EXISTS public.caddies (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    avatar TEXT DEFAULT 'assets/caddy_avatar.png',
    rating NUMERIC(2,1) DEFAULT 5.0,
    club TEXT,
    fee INTEGER DEFAULT 450,
    line_id TEXT,
    lat NUMERIC(9,6),
    lng NUMERIC(9,6),
    address TEXT,
    traits TEXT[] DEFAULT '{}',
    bio TEXT,
    bg_default TEXT DEFAULT 'assets/golf_course_day.png',
    availability JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. ตารางข้อมูลการจอง (Bookings Table)
CREATE TABLE IF NOT EXISTS public.bookings (
    id SERIAL PRIMARY KEY,
    caddy_id INTEGER REFERENCES public.caddies(id) ON DELETE CASCADE,
    caddy_name TEXT,
    golfer_name TEXT NOT NULL,
    golfer_phone TEXT,
    date TEXT,
    time_slot TEXT, -- 'morning' | 'afternoon'
    golf_club TEXT,
    tee_time TEXT,
    status TEXT DEFAULT 'pending', -- 'pending' | 'approved' | 'rejected'
    fee INTEGER DEFAULT 450,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. ตารางข้อมูลประกาศหาแคดดี้ (Board Posts Table)
CREATE TABLE IF NOT EXISTS public.board_posts (
    id SERIAL PRIMARY KEY,
    golfer_name TEXT NOT NULL,
    golf_club TEXT,
    date TEXT,
    tee_time TEXT,
    notes TEXT,
    applicants JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. ตารางความคิดเห็นของแคดดี้ (Reviews Table)
CREATE TABLE IF NOT EXISTS public.reviews (
    id SERIAL PRIMARY KEY,
    caddy_id INTEGER REFERENCES public.caddies(id) ON DELETE CASCADE,
    golfer_name TEXT,
    rating INTEGER DEFAULT 5,
    comment TEXT,
    date TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =======================================================
-- คำสั่งเคลียร์ข้อมูล (หากต้องการเริ่มต้นทดลองใช้งานแบบไม่มี Mock Data)
-- =======================================================
-- TRUNCATE TABLE public.reviews, public.bookings, public.board_posts, public.caddies CASCADE;

-- =======================================================
-- ข้อมูลเริ่มต้นจำลอง (Optional - ลบคอมเมนต์ออกหากต้องการนำเข้าข้อมูลเริ่มต้น)
-- =======================================================
INSERT INTO public.caddies (name, avatar, rating, club, fee, line_id, lat, lng, address, traits, bio, bg_default, availability)
VALUES 
('แคดดี้ เมย์ (Caddy May)', 'assets/caddy_avatar.png', 4.9, 'Nikanti Golf Club', 500, 'caddy_may', 13.8447, 100.0482, 'Nikanti Golf Club', ARRAY['บอกไลน์แม่น', 'พูดอังกฤษได้', 'พัตต์ดี', 'อารมณ์ดี'], 'สวัสดีค่ะ เมย์มีประสบการณ์ดูแลนักกอล์ฟมากกว่า 5 ปี เชี่ยวชาญสนามนิกันติและอัลไพน์เป็นพิเศษ แนะนำเหล็กและช่วยอ่านกรีนให้จบสกอร์สวยๆ ได้แน่นอนค่ะ!', 'assets/golf_course_sunset.png', '{"2026-06-20": {"morning": "available", "afternoon": "busy"}, "2026-06-21": {"morning": "available", "afternoon": "available"}}'::jsonb),

('แคดดี้ แอน (Caddy Ann)', 'https://images.unsplash.com/photo-1594744803329-e58b31de215f?auto=format&fit=crop&q=80&w=200', 4.8, 'Alpine Golf Club', 450, 'caddy_ann', 14.0792, 100.7025, 'Alpine Golf Club', ARRAY['ขับรถดี', 'ใจเย็น', 'ชำนาญระยะ', 'ถ่ายรูปสวย'], 'แคดดี้แอนค่ะ พร้อมดูแลเรื่องระยะไม้กอล์ฟอย่างแม่นยำ ขับรถปลอดภัย อารมณ์ดี ยิ้มแย้มแจ่มใส ช่วยถ่ายรูปเช็คอินสวยๆ ให้ได้ตลอดวันค่ะ!', 'assets/golf_course_day.png', '{"2026-06-20": {"morning": "busy", "afternoon": "available"}, "2026-06-22": {"morning": "available", "afternoon": "available"}}'::jsonb);

INSERT INTO public.reviews (caddy_id, golfer_name, rating, comment, date)
VALUES
(1, 'คุณ สมชาย', 5, 'น้องเมย์บอกไลน์กอล์ฟแม่นมากครับ บริการดีประทับใจสุดๆ', '2026-06-10'),
(1, 'คุณ อภิชาติ', 5, 'ช่วยอ่านกรีนดีมากครับ ชวนคุยอารมณ์ดีตลอด 18 หลุม คราวหน้าจองอีกแน่นอน', '2026-06-12'),
(2, 'คุณ วิทวัส', 5, 'แคดดี้แอนขับรถกอล์ฟปลอดภัยมากครับ ช่วยถ่ายรูปเช็คอินตามกรีนได้สวยมากๆ เลยครับ', '2026-06-08');

INSERT INTO public.bookings (caddy_id, caddy_name, golfer_name, golfer_phone, date, time_slot, golf_club, tee_time, status, fee)
VALUES
(1, 'แคดดี้ เมย์ (Caddy May)', 'คุณ สุรชัย (K. Surachai)', '089-1112222', '2026-06-20', 'morning', 'Nikanti Golf Club', '07:30', 'pending', 500);

INSERT INTO public.board_posts (golfer_name, golf_club, date, tee_time, notes, applicants)
VALUES
('คุณ สุรชัย (K. Surachai)', 'Nikanti Golf Club', '2026-06-22', '08:15', 'ต้องการแคดดี้ช่วยดูระยะเหล็กแม่นๆ และขับรถสุภาพครับ', '[{"caddyId": 2, "caddyName": "แคดดี้ แอน (Caddy Ann)", "avatar": "https://images.unsplash.com/photo-1594744803329-e58b31de215f?auto=format&fit=crop&q=80&w=200", "date": "2026-06-16"}]'::jsonb);
