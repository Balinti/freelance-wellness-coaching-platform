-- Row Level Security Policies
-- Version: 0002

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE routine_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE triage_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE cohorts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cohort_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE cohort_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Programs policies (public read)
CREATE POLICY "Anyone can view programs"
  ON programs FOR SELECT
  TO authenticated, anon
  USING (true);

-- Program days policies (public read)
CREATE POLICY "Anyone can view program days"
  ON program_days FOR SELECT
  TO authenticated, anon
  USING (true);

-- Enrollments policies
CREATE POLICY "Users can view own enrollments"
  ON enrollments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own enrollments"
  ON enrollments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own enrollments"
  ON enrollments FOR UPDATE
  USING (auth.uid() = user_id);

-- Routine completions policies
CREATE POLICY "Users can view own completions"
  ON routine_completions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own completions"
  ON routine_completions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own completions"
  ON routine_completions FOR DELETE
  USING (auth.uid() = user_id);

-- Triage assessments policies
CREATE POLICY "Users can view own assessments"
  ON triage_assessments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments"
  ON triage_assessments FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own assessments"
  ON triage_assessments FOR UPDATE
  USING (auth.uid() = user_id);

-- Progress check-ins policies
CREATE POLICY "Users can view own checkins"
  ON progress_checkins FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own checkins"
  ON progress_checkins FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own checkins"
  ON progress_checkins FOR UPDATE
  USING (auth.uid() = user_id);

-- Video submissions policies
CREATE POLICY "Users can view own submissions"
  ON video_submissions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own submissions"
  ON video_submissions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Coaches can view all submissions"
  ON video_submissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role IN ('coach', 'admin')
    )
  );

CREATE POLICY "Coaches can update submission status"
  ON video_submissions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role IN ('coach', 'admin')
    )
  );

-- Video assets policies
CREATE POLICY "Users can view own video assets"
  ON video_assets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM video_submissions
      WHERE video_submissions.id = video_assets.submission_id
      AND video_submissions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own video assets"
  ON video_assets FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM video_submissions
      WHERE video_submissions.id = video_assets.submission_id
      AND video_submissions.user_id = auth.uid()
    )
  );

CREATE POLICY "Coaches can view all video assets"
  ON video_assets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role IN ('coach', 'admin')
    )
  );

-- Coach feedback policies
CREATE POLICY "Users can view feedback on own submissions"
  ON coach_feedback FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM video_submissions
      WHERE video_submissions.id = coach_feedback.submission_id
      AND video_submissions.user_id = auth.uid()
    )
  );

CREATE POLICY "Coaches can insert feedback"
  ON coach_feedback FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role IN ('coach', 'admin')
    )
  );

CREATE POLICY "Coaches can view all feedback"
  ON coach_feedback FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role IN ('coach', 'admin')
    )
  );

CREATE POLICY "Coaches can update own feedback"
  ON coach_feedback FOR UPDATE
  USING (coach_id = auth.uid());

-- Cohorts policies
CREATE POLICY "Anyone can view cohorts"
  ON cohorts FOR SELECT
  TO authenticated
  USING (true);

-- Cohort members policies
CREATE POLICY "Members can view cohort membership"
  ON cohort_members FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM cohort_members cm
      WHERE cm.cohort_id = cohort_members.cohort_id
      AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can join cohorts"
  ON cohort_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Cohort posts policies
CREATE POLICY "Members can view cohort posts"
  ON cohort_posts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM cohort_members
      WHERE cohort_members.cohort_id = cohort_posts.cohort_id
      AND cohort_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Members can create posts"
  ON cohort_posts FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM cohort_members
      WHERE cohort_members.cohort_id = cohort_posts.cohort_id
      AND cohort_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own posts"
  ON cohort_posts FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can delete any posts"
  ON cohort_posts FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Reports policies
CREATE POLICY "Users can create reports"
  ON reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Admins can view reports"
  ON reports FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update reports"
  ON reports FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Subscriptions policies
CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- Purchases policies
CREATE POLICY "Users can view own purchases"
  ON purchases FOR SELECT
  USING (auth.uid() = user_id);

-- Admin policies for full access (use service role key for admin operations)
-- These are handled via API routes with service role key
