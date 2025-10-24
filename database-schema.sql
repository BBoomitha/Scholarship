-- Database schema for Alumni Scholarship Platform

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  roll_number VARCHAR(50) UNIQUE NOT NULL,
  user_type VARCHAR(20) CHECK (user_type IN ('student', 'alumni')) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  department VARCHAR(100),
  
  -- Student specific fields
  year_of_study INTEGER,
  semester INTEGER,
  
  -- Alumni specific fields
  passed_out_year INTEGER,
  linkedin_profile TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scholarships table
CREATE TABLE scholarships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount_required DECIMAL(10,2) NOT NULL,
  amount_collected DECIMAL(10,2) DEFAULT 0,
  description TEXT,
  total_cgpa DECIMAL(3,2),
  gpa_data DECIMAL(3,2)[],
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contributions table
CREATE TABLE contributions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  alumni_id UUID REFERENCES users(id) ON DELETE CASCADE,
  scholarship_id UUID REFERENCES scholarships(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for scholarships table
CREATE POLICY "Students can view their own scholarships" ON scholarships
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can insert their own scholarships" ON scholarships
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update their own scholarships" ON scholarships
  FOR UPDATE USING (auth.uid() = student_id);

CREATE POLICY "Alumni can view all active scholarships" ON scholarships
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.user_type = 'alumni'
    )
  );

-- RLS Policies for contributions table
CREATE POLICY "Alumni can view their own contributions" ON contributions
  FOR SELECT USING (auth.uid() = alumni_id);

CREATE POLICY "Alumni can insert their own contributions" ON contributions
  FOR INSERT WITH CHECK (auth.uid() = alumni_id);

CREATE POLICY "Students can view contributions to their scholarships" ON contributions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM scholarships 
      WHERE scholarships.id = scholarship_id 
      AND scholarships.student_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_scholarships_student_id ON scholarships(student_id);
CREATE INDEX idx_scholarships_status ON scholarships(status);
CREATE INDEX idx_contributions_alumni_id ON contributions(alumni_id);
CREATE INDEX idx_contributions_scholarship_id ON contributions(scholarship_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scholarships_updated_at BEFORE UPDATE ON scholarships
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
