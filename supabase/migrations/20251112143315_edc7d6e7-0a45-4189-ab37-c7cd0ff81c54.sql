-- Add preferred_language column to profiles table
ALTER TABLE profiles 
ADD COLUMN preferred_language TEXT DEFAULT 'english';

-- Add index for language queries
CREATE INDEX idx_profiles_language ON profiles(preferred_language);

-- Add comment for documentation
COMMENT ON COLUMN profiles.preferred_language IS 'User preferred language for content recommendations (telugu, hindi, tamil, english, etc.)';

-- Update existing users to have default language
UPDATE profiles 
SET preferred_language = 'english' 
WHERE preferred_language IS NULL;