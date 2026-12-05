-- Verified ranges retain the distinction between employer-published pay and estimates.
ALTER TABLE salary_ranges ADD COLUMN evidence_kind VARCHAR(24)
  CHECK (evidence_kind IN ('employer-published', 'third-party-estimate'));
