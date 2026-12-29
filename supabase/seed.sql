-- KisanMitra Phase 02 Seed Data
-- Core reviewed crop catalog only. No fictional phone numbers or private data.

insert into public.crops (slug, category, name_en, name_hi, name_mr, synonyms, reviewed)
values
  ('onion', 'vegetables', 'Onion', 'प्याज़', 'कांदा', array['pyaz', 'kanda', 'pyaaz', 'onions'], true),
  ('soybean', 'oilseeds', 'Soybean', 'सोयाबीन', 'सोयाबीन', array['soya', 'soyabean'], true),
  ('wheat', 'grains', 'Wheat', 'गेहूँ', 'गहू', array['gehu', 'gahu', 'gehun'], true),
  ('tomato', 'vegetables', 'Tomato', 'टमाटर', 'टोमॅटो', array['tamatar', 'tomatoes'], true),
  ('cotton', 'fibre', 'Cotton', 'कपास', 'कापूस', array['kapas', 'kapus'], true),
  ('sugarcane', 'other', 'Sugarcane', 'गन्ना', 'ऊस', array['ganna', 'oos', 'us'], true),
  ('rice', 'grains', 'Rice', 'धान / चावल', 'भात / तांदूळ', array['dhan', 'chawal', 'bhat', 'tandul'], true)
on conflict (slug) do nothing;
