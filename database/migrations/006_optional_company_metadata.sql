-- Allow sourced office profiles to omit unresolved historical and social metadata.
ALTER TABLE companies MODIFY founded INTEGER NULL,
  MODIFY headquarters VARCHAR(200) NULL, MODIFY linkedin VARCHAR(500) NULL;
