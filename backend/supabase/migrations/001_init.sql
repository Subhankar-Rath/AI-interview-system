-- Supabase DB setup
CREATE EXTENSION IF NOT EXISTS vector;

-- 1. profiles
CREATE TABLE profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id),
    name text,
    email text,
    role text DEFAULT 'candidate' CHECK (role IN ('candidate', 'recruiter', 'admin')),
    avatar_url text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 2. questions
CREATE TABLE questions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    text text NOT NULL,
    category text CHECK (category IN ('Technical', 'Behavioral', 'Situational')),
    difficulty text CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    q_order int UNIQUE,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

INSERT INTO questions (q_order, category, difficulty, text) VALUES
(1, 'Technical', 'Easy', 'Tell me about yourself and your experience with frontend development.'),
(2, 'Technical', 'Easy', 'What is the difference between var, let, and const in JavaScript?'),
(3, 'Technical', 'Medium', 'Explain React component lifecycle and hooks like useEffect.'),
(4, 'Technical', 'Medium', 'How do you handle state management in large React applications?'),
(5, 'Behavioral', 'Medium', 'Describe a challenging bug you fixed and how you approached it.'),
(6, 'Technical', 'Easy', 'What is CSS specificity and how does it affect styling?'),
(7, 'Technical', 'Hard', 'How do you optimise the performance of a web application?'),
(8, 'Technical', 'Medium', 'Explain the difference between REST and GraphQL APIs.'),
(9, 'Technical', 'Medium', 'How do you ensure your code is accessible (a11y)?'),
(10, 'Behavioral', 'Easy', 'Where do you see yourself in 3 years as a frontend developer?');

-- 3. sessions
CREATE TABLE sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) NOT NULL,
    job_role text DEFAULT 'Frontend Developer',
    status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
    current_q int DEFAULT 1,
    voice_clarity int DEFAULT 0,
    bg_score int DEFAULT 0,
    started_at timestamptz DEFAULT now(),
    ended_at timestamptz,
    recording_url text
);

-- 4. answers
CREATE TABLE answers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id uuid REFERENCES sessions(id) ON DELETE CASCADE,
    question_id uuid REFERENCES questions(id),
    q_number int NOT NULL,
    transcript text NOT NULL,
    duration_sec int DEFAULT 0,
    score int,
    feedback text,
    ai_ack text,
    embedding vector(384),
    created_at timestamptz DEFAULT now()
);

-- 5. reports
CREATE TABLE reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id uuid UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
    overall_score float NOT NULL,
    grade text,
    hire_recommendation text,
    summary text,
    strengths text[] DEFAULT '{}',
    improvements text[] DEFAULT '{}',
    per_question jsonb DEFAULT '[]',
    technical_score float,
    behavioral_score float,
    created_at timestamptz DEFAULT now()
);

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_self_select" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_self_update" ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "sessions_self_all" ON sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "sessions_recruiter_select" ON sessions FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND role = 'recruiter')
);

CREATE POLICY "answers_self_all" ON answers FOR ALL USING (
  EXISTS (SELECT 1 FROM sessions WHERE sessions.id = session_id AND sessions.user_id = auth.uid())
);
CREATE POLICY "answers_recruiter_select" ON answers FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND role = 'recruiter')
);

CREATE POLICY "reports_self_select" ON reports FOR SELECT USING (
  EXISTS (SELECT 1 FROM sessions WHERE sessions.id = session_id AND sessions.user_id = auth.uid())
);
CREATE POLICY "reports_recruiter_select" ON reports FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND role = 'recruiter')
);

CREATE POLICY "questions_auth_select" ON questions FOR SELECT USING (auth.role() = 'authenticated');

-- REALTIME
ALTER PUBLICATION supabase_realtime ADD TABLE answers;
ALTER PUBLICATION supabase_realtime ADD TABLE sessions;

-- STORAGE
INSERT INTO storage.buckets (id, name, public) VALUES ('recordings', 'recordings', false);

CREATE POLICY "Recordings own user insert" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'recordings' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Recordings own user select" ON storage.objects FOR SELECT USING (
  bucket_id = 'recordings' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- FUNCTION pgvector
CREATE OR REPLACE FUNCTION match_answers(
  query_embedding vector(384),
  match_count int DEFAULT 5,
  session_filter uuid DEFAULT null
) RETURNS TABLE(id uuid, transcript text, score int, similarity float)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    a.id,
    a.transcript,
    a.score,
    1 - (a.embedding <=> query_embedding) AS similarity
  FROM answers a
  WHERE a.embedding IS NOT NULL
    AND (session_filter IS NULL OR a.session_id = session_filter)
  ORDER BY a.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
