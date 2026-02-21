-- ============================================================
-- VERIFIEDMEASURE — SEED DATA
-- Run AFTER schema.sql
-- Adds ~15-20 rows per vertical for development/testing
-- NOTE: Replace 'YOUR_USER_UUID' with a real auth.users id
--       to test credit and unlock flows
-- ============================================================

-- ============================================================
-- Seed credits for a test user (replace UUID)
-- ============================================================
-- INSERT INTO credit_ledger (user_id, delta, reason)
-- VALUES ('YOUR_USER_UUID', 1000, 'initial_seed');

-- ============================================================
-- 1) COMPANIES (dealflow)
-- ============================================================
INSERT INTO companies (company_name, funding_stage, total_raised, sector, country, founded_year, investors, intelligence_score, workflow_status) VALUES
('Apex Ventures', 'series-b', 45000000, 'Fintech', 'US', 2019, 'Accel, Sequoia', 87, 'active'),
('NovaTech AI', 'series-a', 12000000, 'Artificial Intelligence', 'US', 2021, 'YC W21, Andreessen Horowitz', 92, 'active'),
('GreenLeaf Energy', 'seed', 2500000, 'CleanTech', 'UK', 2022, 'Breakthrough Energy', 74, 'prospect'),
('MediScan Pro', 'series-c', 120000000, 'HealthTech', 'US', 2018, 'General Atlantic, KKR', 95, 'active'),
('Quantum Ledger', 'series-a', 18000000, 'Blockchain', 'Singapore', 2020, 'Paradigm, a16z crypto', 81, 'active'),
('CloudStack Inc', 'growth', 250000000, 'SaaS', 'US', 2016, 'Tiger Global, SoftBank', 98, 'portfolio'),
('BioSynth Labs', 'series-b', 67000000, 'Biotech', 'Germany', 2018, 'EQT Ventures, Balderton', 89, 'active'),
('RetailMind', 'seed', 1800000, 'Retail Tech', 'Australia', 2023, 'Blackbird Ventures', 63, 'prospect'),
('LogiRoute', 'series-a', 9500000, 'Logistics', 'India', 2020, 'Sequoia India, Accel', 79, 'active'),
('CyberShield Corp', 'series-b', 34000000, 'Cybersecurity', 'Israel', 2019, 'Team8, YL Ventures', 88, 'active'),
('EdTech Global', 'series-a', 15000000, 'Education', 'Canada', 2021, 'Owl Ventures', 76, 'prospect'),
('FoodChain AI', 'seed', 3200000, 'AgriTech', 'Netherlands', 2022, 'Antler, Kima Ventures', 71, 'new'),
('SpaceMesh', 'series-c', 89000000, 'Space Tech', 'US', 2017, 'Lux Capital, Founders Fund', 94, 'active'),
('NanoMed Devices', 'series-b', 52000000, 'MedTech', 'Sweden', 2018, 'HealthCap, Sofinnova', 90, 'active'),
('DataPulse Analytics', 'series-a', 11000000, 'Data & Analytics', 'US', 2021, 'Redpoint, Craft Ventures', 83, 'active');

-- ============================================================
-- 2) B2B LEADS (salesintel)
-- ============================================================
INSERT INTO b2b_leads (company, full_name, title, email, phone, employee_count, industry, country, email_status, priority, workflow_status, intelligence_score) VALUES
('Acme Corp', 'James Wilson', 'VP Sales', 'j.wilson@acme.com', '+1-555-0101', 500, 'Manufacturing', 'US', 'verified', 'high', 'contacted', 91),
('BrightPath Inc', 'Sarah Chen', 'CTO', 's.chen@brightpath.io', '+1-555-0102', 120, 'SaaS', 'US', 'verified', 'high', 'qualified', 88),
('Global Dynamics', 'Michael Torres', 'Director of IT', 'm.torres@globaldyn.com', '+44-20-0103', 2000, 'Consulting', 'UK', 'verified', 'normal', 'new', 72),
('Stellar Systems', 'Emma Johannsen', 'Head of Operations', 'e.johannsen@stellar.se', '+46-8-0104', 350, 'Technology', 'Sweden', 'unknown', 'normal', 'new', 65),
('Pacific Rim Ltd', 'David Park', 'CEO', 'd.park@pacificrim.sg', '+65-6-0105', 85, 'Finance', 'Singapore', 'verified', 'high', 'proposal', 95),
('Meridian Health', 'Lisa Okonkwo', 'Procurement Manager', 'l.okonkwo@meridianhealth.com', '+1-555-0106', 1200, 'Healthcare', 'US', 'verified', 'high', 'negotiation', 93),
('TechForge GmbH', 'Klaus Bauer', 'Engineering Lead', 'k.bauer@techforge.de', '+49-30-0107', 200, 'Engineering', 'Germany', 'bounced', 'low', 'new', 54),
('Sunrise Retail', 'Ana Morales', 'Purchasing Director', 'a.morales@sunrise.mx', '+52-55-0108', 600, 'Retail', 'Mexico', 'verified', 'normal', 'contacted', 78),
('Alpine Capital', 'François Dupont', 'Managing Director', 'f.dupont@alpinecap.ch', '+41-44-0109', 45, 'Finance', 'Switzerland', 'verified', 'high', 'qualified', 97),
('Nexus Pharma', 'Dr. Raj Patel', 'R&D Director', 'r.patel@nexuspharma.in', '+91-22-0110', 800, 'Pharmaceuticals', 'India', 'verified', 'normal', 'new', 80),
('BlueSky Aviation', 'Tom Bradley', 'CFO', 't.bradley@bluesky.aero', '+1-555-0111', 3500, 'Aviation', 'US', 'verified', 'high', 'contacted', 86),
('EcoWave Solutions', 'Ingrid Holm', 'Sustainability Lead', 'i.holm@ecowave.no', '+47-22-0112', 90, 'CleanTech', 'Norway', 'unknown', 'normal', 'new', 68),
('Vertex Logistics', 'Chen Wei', 'Supply Chain VP', 'c.wei@vertexlog.cn', '+86-10-0113', 4000, 'Logistics', 'China', 'verified', 'high', 'proposal', 89),
('ClearView Media', 'Sophie Lambert', 'CMO', 's.lambert@clearview.fr', '+33-1-0114', 150, 'Media', 'France', 'verified', 'normal', 'contacted', 75),
('IronGate Security', 'Ahmed Hassan', 'CISO', 'a.hassan@irongate.ae', '+971-4-0115', 250, 'Security', 'UAE', 'verified', 'high', 'qualified', 92);

-- ============================================================
-- 3) SUPPLIERS (supplyintel)
-- ============================================================
INSERT INTO suppliers (supplier_name, country, region, tier, primary_category, risk_score, compliance_status, lead_time_days, certifications) VALUES
('ZhangTech Components', 'China', 'Asia Pacific', '1', 'Electronics', 72, 'non-compliant', 45, 'ISO 9001'),
('Müller Precision GmbH', 'Germany', 'Europe', '1', 'Machined Parts', 18, 'compliant', 12, 'ISO 9001, ISO 14001, IATF 16949'),
('Apex Textiles Ltd', 'Bangladesh', 'South Asia', '2', 'Textiles', 81, 'non-compliant', 60, 'BSCI'),
('Nordic Alloys AS', 'Norway', 'Europe', '1', 'Metals', 12, 'compliant', 18, 'ISO 9001, ISO 45001'),
('SunRise Plastics', 'Vietnam', 'Asia Pacific', '2', 'Plastics', 65, 'partial', 35, 'ISO 9001'),
('Amazon Basin Woods', 'Brazil', 'Latin America', '3', 'Raw Materials', 88, 'non-compliant', 90, 'FSC'),
('Precision Springs Co', 'US', 'North America', '1', 'Springs & Fasteners', 9, 'compliant', 7, 'ISO 9001, AS9100, IATF'),
('Hakim Industrial', 'Egypt', 'MENA', '2', 'Chemicals', 55, 'partial', 40, 'ISO 9001'),
('Seoul Electronics', 'South Korea', 'Asia Pacific', '1', 'Semiconductors', 22, 'compliant', 20, 'ISO 9001, AEC-Q100'),
('Lagos Logistics Hub', 'Nigeria', 'Africa', '3', 'Warehousing', 76, 'non-compliant', 55, 'None'),
('Iberian Cork SA', 'Portugal', 'Europe', '2', 'Natural Materials', 28, 'compliant', 25, 'ISO 9001, FSC'),
('Siam Rubber Corp', 'Thailand', 'Asia Pacific', '2', 'Rubber', 41, 'partial', 30, 'ISO 9001'),
('Rocky Mountain Timber', 'Canada', 'North America', '2', 'Lumber', 15, 'compliant', 21, 'SFI, FSC, ISO 14001'),
('Tata Advanced Materials', 'India', 'South Asia', '1', 'Composites', 33, 'compliant', 28, 'ISO 9001, AS9100'),
('Kavkaz Steel JSC', 'Russia', 'Eastern Europe', '3', 'Steel', 91, 'non-compliant', 120, 'GOST');

-- ============================================================
-- 4) CLINICAL TRIALS (clinicalintel)
-- ============================================================
INSERT INTO clinical_trials (trial_title, phase, recruitment_status, condition, intervention_type, sponsor_company, eligibility_criteria, locations, complexity_score) VALUES
('AURORA-1: Atogepant in Chronic Migraine', 'Phase 3', 'recruiting', 'Chronic Migraine', 'Drug', 'AbbVie Inc', 'Age 18-65, ≥15 headache days/month', 'US, EU, Canada', 78),
('BEACON Study: Pembrolizumab + Chemo in NSCLC', 'Phase 3', 'recruiting', 'Non-small cell lung cancer', 'Combination', 'Merck Sharp & Dohme', 'Stage IV NSCLC, PD-L1 ≥1%', 'Global (35 countries)', 95),
('PIONEER: Gene Therapy for Sickle Cell Disease', 'Phase 1/2', 'recruiting', 'Sickle Cell Disease', 'Gene Therapy', 'Vertex Pharmaceuticals', 'Age 12-35, severe SCD', 'US, UK', 99),
('RADIAN: Oral GLP-1 in T2D', 'Phase 2', 'recruiting', 'Type 2 Diabetes', 'Drug', 'Novo Nordisk', 'HbA1c 7-10%, BMI 27-45', 'US, Denmark, Germany', 72),
('SOLSTICE: CAR-T for Relapsed DLBCL', 'Phase 2', 'recruiting', 'Diffuse Large B-Cell Lymphoma', 'Cell Therapy', 'Bristol-Myers Squibb', '2+ prior lines of therapy', 'US, EU', 97),
('CLARITY: AI-Guided Depression Therapy', 'Phase 2', 'completed', 'Major Depressive Disorder', 'Device + Drug', 'Alto Neuroscience', 'PHQ-9 ≥10, age 22-65', 'US', 68),
('TITAN: Tezepelumab in COPD', 'Phase 3', 'not_yet_recruiting', 'COPD', 'Biologic', 'AstraZeneca', 'COPD GOLD Stage 3-4, ≥2 exacerbations', 'Global', 83),
('APEX: Novel PCSK9 Inhibitor in FH', 'Phase 2', 'recruiting', 'Familial Hypercholesterolemia', 'Drug', 'Ionis Pharmaceuticals', 'LDL >190mg/dL, statin intolerant', 'US, Canada, EU', 74),
('NOVA: Subcutaneous IL-17 in PsA', 'Phase 3', 'recruiting', 'Psoriatic Arthritis', 'Biologic', 'UCB Pharma', 'Active PsA, inadequate NSAID response', 'Global (40 countries)', 79),
('DELTA: mRNA Vaccine for Flu', 'Phase 2', 'recruiting', 'Influenza', 'Vaccine', 'Moderna', 'Age ≥65, high-risk population', 'US, EU, Japan', 71),
('CORAL: Finerenone in CKD + T2D', 'Phase 3', 'completed', 'Chronic Kidney Disease', 'Drug', 'Bayer AG', 'eGFR 25-60, UACR ≥300', 'Global', 85),
('HELIX: CRISPR Base Editing in Hemophilia A', 'Phase 1', 'recruiting', 'Hemophilia A', 'Gene Editing', 'Beam Therapeutics', 'Severe HA, age 18+, no inhibitors', 'US, UK, France', 98),
('SUNRISE: Vagal Nerve Stim in Heart Failure', 'Phase 2', 'active_not_recruiting', 'Heart Failure', 'Device', 'Boston Scientific', 'NYHA III, EF <35%', 'US, Germany', 80),
('EPOCH: Anti-TDP-43 in ALS', 'Phase 1', 'recruiting', 'ALS', 'Antisense Oligonucleotide', 'Ionis Pharmaceuticals', 'Early ALS, TDP-43 pathology confirmed', 'US, Canada', 96),
('VANTAGE: Semaglutide in MASH', 'Phase 3', 'recruiting', 'Metabolic Steatohepatitis', 'Drug', 'Novo Nordisk', 'Biopsy-confirmed MASH, NAS ≥4', 'Global', 88);

-- ============================================================
-- 5) LEGAL CASES (legalintel)
-- ============================================================
INSERT INTO legal_cases (case_title, jurisdiction, case_type, status, filed_date, damages_claimed, parties, counsel) VALUES
('Smith v. TechGiant Corp — Patent Infringement', 'S.D.N.Y.', 'Patent', 'active', '2024-03-15', 45000000, 'Plaintiff: Smith Innovations LLC; Defendant: TechGiant Corp', 'Quinn Emanuel Urquhart & Sullivan'),
('State AG v. MegaBank — Consumer Fraud', 'N.D. Cal.', 'Consumer Protection', 'active', '2023-11-01', 320000000, 'Plaintiff: California AG; Defendant: MegaBank NA', 'Boies Schiller Flexner'),
('In re: PharmaCo Securities Litigation', 'D. Del.', 'Securities Class Action', 'active', '2024-01-22', 1200000000, 'Class Lead Plaintiff: Pension Fund; Defendant: PharmaCo Inc', 'Bernstein Litowitz'),
('AutoMaker Inc v. EV Startup — Trade Secret', 'E.D. Mich.', 'Trade Secret', 'active', '2024-05-10', 89000000, 'Plaintiff: AutoMaker Inc; Defendant: VoltDrive LLC', 'Jones Day'),
('Retailer v. Insurer — Business Interruption', 'N.D. Ill.', 'Insurance', 'settled', '2022-09-01', 15000000, 'Plaintiff: Midwest Retail Group; Defendant: Steadfast Insurance', 'Covington & Burling'),
('DOJ v. PharmaDistrib — Anti-Kickback', 'D. Mass.', 'Healthcare Fraud', 'active', '2023-07-14', 450000000, 'Plaintiff: US DOJ; Defendant: PharmaDistrib Corp', 'Ropes & Gray'),
('SocialMedia Co — EU Data Privacy Action', 'Dublin CJEU', 'Data Privacy', 'active', '2023-12-01', 780000000, 'Plaintiff: EU DPC; Defendant: SocialMedia Ireland Ltd', 'Matheson LLP'),
('Construction LLC v. City — Contract Dispute', 'D.C. Superior Court', 'Contract', 'active', '2024-02-28', 22000000, 'Plaintiff: Metro Builders LLC; Defendant: DC Government', 'Arent Fox'),
('Shareholders v. CEO — Breach of Fiduciary Duty', 'Del. Chancery', 'Corporate Governance', 'active', '2024-04-01', 67000000, 'Plaintiffs: Shareholders; Defendant: ExCo Inc, John Doe CEO', 'Grant & Eisenhofer'),
('Food Co v. Supplier — Product Liability', 'C.D. Cal.', 'Product Liability', 'settled', '2023-05-15', 8500000, 'Plaintiff: Sunshine Foods Inc; Defendant: AgriSupply Corp', 'Shook Hardy & Bacon'),
('Tech Patent Pool v. Wireless Startup', 'W.D. Tex.', 'Patent', 'active', '2024-06-01', 35000000, 'Plaintiff: SEP Patent Pool; Defendant: ConnectWave Inc', 'Sidley Austin'),
('In re: CryptoExchange Bankruptcy', 'D. Del. Bankr.', 'Bankruptcy', 'active', '2023-11-15', 2400000000, 'Debtor: CryptoEx LLC; Creditors Committee', 'Sullivan & Cromwell'),
('Hospital v. EMR Vendor — Malpractice Contribution', 'N.D. Ga.', 'Medical Malpractice', 'active', '2024-01-08', 12000000, 'Plaintiff: Peachtree Memorial; Defendant: EHR Systems Inc', 'Hawkins Parnell'),
('FTC v. Franchise System — Deceptive Practices', 'D.D.C.', 'Regulatory Enforcement', 'active', '2024-03-20', 95000000, 'Plaintiff: FTC; Defendant: QuickServe Franchise Corp', 'Wilmer Hale'),
('Whistleblower v. Defense Contractor', 'E.D. Va.', 'False Claims Act', 'active', '2023-08-30', 560000000, 'Relator: John Doe; Defendant: AeroDefense Systems', 'Phillips & Cohen');

-- ============================================================
-- 6) MARKET ENTITIES (marketresearch)
-- ============================================================
INSERT INTO market_entities (brand_name, category, subcategory, market_region, trend_score, sentiment_score, data_source, products) VALUES
('Luminary Coffee', 'Food & Beverage', 'Specialty Coffee', 'North America', 87, 82, 'Social + Retail', 'Premium espresso, cold brew, RTD cans'),
('GreenStep Apparel', 'Fashion', 'Sustainable Fashion', 'Global', 91, 88, 'Social + Survey', 'Recycled-material activewear'),
('TechNest Smart Home', 'Consumer Electronics', 'Smart Home', 'North America', 78, 71, 'Retail + Reviews', 'Smart displays, sensors, hubs'),
('AquaVital Water', 'Food & Beverage', 'Functional Beverages', 'Global', 83, 79, 'Retail', 'Mineral water, electrolyte drinks'),
('BrightBite Pet Food', 'Pet Care', 'Premium Pet Food', 'North America', 95, 93, 'Social + Retail', 'Grain-free kibble, freeze-dried raw'),
('UrbanMove Scooters', 'Micromobility', 'Electric Scooters', 'Europe', 72, 65, 'Social + Survey', 'E-scooters, accessories'),
('CleanSlate Beauty', 'Beauty & Personal Care', 'Clean Beauty', 'Global', 89, 86, 'Social + Reviews', 'Skincare serums, SPF, cleansers'),
('FitFlow Wearables', 'Consumer Electronics', 'Wearables', 'Global', 81, 75, 'Retail + Reviews', 'Smart rings, fitness bands'),
('Meadow & Mill Foods', 'Food & Beverage', 'Plant-Based', 'Europe', 76, 70, 'Retail + Survey', 'Plant-based meat, dairy alternatives'),
('SkyLearn EdTech', 'Education', 'Online Learning', 'Global', 68, 62, 'Social + Survey', 'Skill courses, certifications'),
('ZenSpace Furniture', 'Home & Living', 'Minimalist Furniture', 'North America', 74, 78, 'Social + Retail', 'Modular sofas, storage systems'),
('PureShot Beverages', 'Food & Beverage', 'Health Shots', 'North America', 93, 87, 'Retail + Social', 'Ginger shots, immunity blends'),
('MicroGreens Co', 'Food & Beverage', 'Specialty Produce', 'North America', 79, 84, 'Retail', 'Hydroponic microgreens, sprouts'),
('NovaDrive Auto', 'Automotive', 'EV Accessories', 'Global', 85, 73, 'Social + Reviews', 'EV chargers, adapters, mats'),
('SoundWave Audio', 'Consumer Electronics', 'Audio', 'Global', 88, 84, 'Retail + Reviews', 'Wireless earbuds, headphones, speakers');

-- ============================================================
-- 7) PAPERS (academicintel)
-- ============================================================
INSERT INTO papers (title, doi, journal, published_year, field_of_study, citation_count, is_open_access, collaboration_score, h_index, impact_factor, authors, funding_source) VALUES
('Attention Is All You Need', '10.48550/arXiv.1706.03762', 'NeurIPS', 2017, 'Machine Learning', 62453, true, 94, 142, 18.5, 'Vaswani A, Shazeer N, Parmar N, et al.', 'Google Brain'),
('BERT: Pre-training of Deep Bidirectional Transformers', '10.18653/v1/N19-1423', 'NAACL', 2019, 'NLP', 48201, true, 88, 128, 14.2, 'Devlin J, Chang M-W, Lee K, Toutanova K', 'Google AI Language'),
('Deep Learning for Drug Discovery', '10.1038/s41573-019-0024-5', 'Nature Reviews Drug Discovery', 2019, 'Cheminformatics', 3812, false, 79, 67, 84.7, 'Stokes JM, Yang K, Swanson K, et al.', 'NIH R01 GM123456'),
('CRISPR-Cas9 Off-Target Effects in Human Genome', '10.1126/science.aac7557', 'Science', 2015, 'Genomics', 7234, false, 82, 89, 56.9, 'Ran FA, Hsu PD, Wright J, et al.', 'NIH and HHMI'),
('Climate Change and Global Food Security', '10.1126/science.aax2342', 'Science', 2020, 'Environmental Science', 2156, true, 71, 54, 56.9, 'Tigchelaar M, Battisti DS, Naylor RL, Ray DK', 'NSF Grant 1737899'),
('Universal Basic Income: Evidence from Kenya', '10.3386/w29800', 'NBER Working Paper', 2022, 'Economics', 445, true, 65, 38, 8.4, 'Egger D, Haushofer J, Miguel E, et al.', 'GiveDirectly, Omidyar Network'),
('Quantum Supremacy Using a Programmable Superconducting Processor', '10.1038/s41586-019-1666-5', 'Nature', 2019, 'Quantum Computing', 4567, false, 93, 112, 69.5, 'Arute F, Arya K, Babbush R, et al.', 'Google LLC'),
('mRNA Vaccines — A New Era in Vaccinology', '10.1038/nrd.2017.243', 'Nature Reviews Drug Discovery', 2018, 'Immunology', 1890, false, 74, 78, 84.7, 'Pardi N, Hogan MJ, Porter FW, Weissman D', 'NIH NIAID'),
('Large Language Models and Emergent Capabilities', '10.48550/arXiv.2206.07682', 'arXiv Preprint', 2022, 'AI Safety', 3201, true, 87, 62, 0, 'Wei J, Tay Y, Bommasani R, et al.', 'Google Research, Stanford CRFM'),
('Social Determinants of Health: A Meta-Analysis', '10.1056/NEJMsa1702441', 'NEJM', 2020, 'Public Health', 1678, false, 68, 71, 176.1, 'McGinnis JM, Williams-Russo P, Knickman JR', 'Commonwealth Fund'),
('Battery Technologies for Electric Vehicles', '10.1038/s41578-020-0216-y', 'Nature Reviews Materials', 2020, 'Materials Science', 2934, false, 83, 88, 74.5, 'Liu J, Bao Z, Cui Y, et al.', 'DOE, NSF'),
('Microbiome and Mental Health: Gut-Brain Axis', '10.1038/s41380-019-0445-5', 'Molecular Psychiatry', 2019, 'Neuroscience', 1245, false, 76, 59, 13.4, 'Cryan JF, O''Riordan KJ, Cowan CSM, et al.', 'Science Foundation Ireland'),
('Federated Learning: Challenges, Methods, and Future Directions', '10.1109/MSP.2020.2975749', 'IEEE Signal Processing Magazine', 2020, 'Machine Learning', 2867, true, 82, 74, 11.9, 'Li T, Sahu AK, Talwalkar A, Smith V', 'NSF, DARPA'),
('Deforestation and Carbon Emissions in the Amazon', '10.1126/sciadv.abe2173', 'Science Advances', 2021, 'Environmental Science', 892, true, 69, 48, 13.1, 'Gatti LV, Basso LS, Miller JB, et al.', 'INPE, FAPESP'),
('Protein Structure Prediction with AlphaFold', '10.1038/s41586-021-03819-2', 'Nature', 2021, 'Structural Biology', 18943, true, 97, 134, 69.5, 'Jumper J, Evans R, Pritzel A, et al.', 'DeepMind');

-- ============================================================
-- 8) CREATORS (creatorintel)
-- ============================================================
INSERT INTO creators (creator_name, primary_platform, niche, country, followers, engagement_rate, is_verified, avg_views, post_frequency, audience_demographics, brand_partnerships) VALUES
('TechWithLena', 'youtube', 'Tech Reviews', 'US', 2400000, 4.2, true, 320000, '3x/week', '18-34 male, US 52%, EU 28%', 'Squarespace, NordVPN, Notion'),
('@StyleByMaya', 'instagram', 'Fashion & Lifestyle', 'UK', 890000, 6.8, true, 0, 'daily', '22-35 female, UK 45%, US 30%', 'ASOS, Zara, Glossier'),
('CookWithCarlo', 'tiktok', 'Cooking', 'Italy', 3200000, 8.1, true, 1800000, '2x/day', '25-44, Global, Female 68%', 'Barilla, De Cecco, Le Creuset'),
('FitLifeJordan', 'youtube', 'Fitness & Health', 'US', 1100000, 5.3, true, 180000, '4x/week', '18-35, US 60%, AUS 12%', 'MyProtein, Gymshark, Whoop'),
('FinanceWithPhil', 'twitter', 'Personal Finance', 'US', 420000, 3.1, false, 0, '5x/day', '28-45 male, US 78%', 'Robinhood, M1 Finance'),
('@TravelTales_Nia', 'instagram', 'Travel', 'South Africa', 670000, 7.4, true, 0, '4x/week', '22-38, Global, Female 62%', 'Airbnb, Booking.com, Away'),
('GameStreamKai', 'twitch', 'Gaming', 'South Korea', 540000, 9.2, false, 45000, 'daily', '16-28 male, KR 35%, US 25%', 'HyperX, G2A, Discord'),
('ScienceSimplified', 'youtube', 'Science Education', 'Canada', 980000, 4.9, true, 220000, '2x/week', '16-30, Global, Male 55%', 'Brilliant.org, Audible'),
('@PetParent_Hana', 'instagram', 'Pet Lifestyle', 'Japan', 1500000, 11.2, true, 0, 'daily', '25-40 female, JP 42%, US 25%', 'Royal Canin, Chewy, PetCo'),
('MindfulMoments_Z', 'tiktok', 'Wellness & Meditation', 'Australia', 2800000, 9.8, true, 2200000, '3x/day', '22-40 female, Global', 'Headspace, Calm, Lululemon'),
('CryptoAnalytix', 'youtube', 'Crypto & Web3', 'Singapore', 720000, 3.8, false, 95000, '5x/week', '22-38 male, Global', 'Binance, Ledger, CoinGecko'),
('@ArchDesign_Leon', 'instagram', 'Architecture & Design', 'Spain', 430000, 5.6, false, 0, '3x/week', '25-45, Global, Male 58%', 'IKEA, B&B Italia'),
('DIYHomeHacks', 'tiktok', 'Home Improvement', 'US', 4100000, 7.3, true, 3500000, '2x/day', '28-45, US 70%, CAN 15%', 'Home Depot, DeWalt, 3M'),
('@FoodChemistry_Dr', 'instagram', 'Food Science', 'Germany', 310000, 8.9, false, 0, '4x/week', '20-40, Global, Mixed', 'Thermomix, KitchenAid'),
('ParentingRealTalk', 'youtube', 'Parenting', 'US', 850000, 6.1, true, 145000, '2x/week', '28-40 female, US 65%', 'Pampers, Target, Hello Fresh');

-- ============================================================
-- 9) GAME STUDIOS (gamingintel)
-- ============================================================
INSERT INTO game_studios (studio_name, country, founded_year, team_size, engine_used, avg_metacritic, funding_stage, tech_stack, games_released, community_size) VALUES
('PixelForge Interactive', 'US', 2016, 45, 'Unreal Engine 5', 82, 'series-a', 'C++, Python, AWS', 8, 125000),
('Nordic Noir Games', 'Sweden', 2018, 28, 'Unity', 76, 'seed', 'C#, Azure, Playfab', 4, 67000),
('Sakura Studio', 'Japan', 2012, 120, 'Proprietary', 91, 'growth', 'C++, PS5 SDK, Switch SDK', 22, 890000),
('BinaryWolf', 'UK', 2020, 18, 'Godot', 71, 'seed', 'GDScript, Python, Steam API', 3, 28000),
('Vortex Entertainment', 'Canada', 2015, 85, 'Unreal Engine 5', 88, 'series-b', 'C++, Perforce, AWS', 12, 450000),
('StellarByte Studios', 'South Korea', 2017, 200, 'Unity', 79, 'series-a', 'C#, Java, Kubernetes', 15, 1200000),
('Polygon Dreams', 'Brazil', 2019, 32, 'Unity', 68, 'seed', 'C#, Node.js', 5, 42000),
('Iron Mountain Games', 'Germany', 2014, 65, 'Unreal Engine 5', 85, 'series-a', 'C++, Wwise, Azure', 9, 230000),
('Aurora Interactive', 'Finland', 2016, 40, 'Unity', 80, 'series-a', 'C#, Analytics SDK', 7, 178000),
('Midnight Protocol', 'France', 2021, 12, 'Godot', 74, 'seed', 'GDScript, itch.io', 2, 18000),
('ChromeCore', 'US', 2013, 350, 'Unreal Engine 5', 93, 'growth', 'C++, Houdini, Perforce', 18, 2100000),
('Serpent Scale Games', 'Australia', 2018, 22, 'Unity', 73, 'seed', 'C#, Firebase', 4, 35000),
('Thunderclap Interactive', 'Poland', 2015, 78, 'Unreal Engine 5', 87, 'series-b', 'C++, JIRA, Jenkins', 11, 390000),
('Lotus Byte', 'India', 2020, 55, 'Unity', 65, 'series-a', 'C#, Firebase, Unity Analytics', 6, 580000),
('Wayward Compass', 'New Zealand', 2019, 16, 'Godot', 78, 'seed', 'GDScript, Steam', 3, 22000);

-- ============================================================
-- 10) PROPERTIES (realestateintel)
-- ============================================================
INSERT INTO properties (property_name, property_type, city, state, zip_code, valuation_estimate, risk_score, debt_maturity_flag, owner_name, loan_amount) VALUES
('Meridian Tower Office Complex', 'Commercial Office', 'Chicago', 'IL', '60601', 48000000, 42, false, 'Meridian Properties LLC', 28000000),
('Sunridge Apartments Phase II', 'Multifamily', 'Austin', 'TX', '78701', 24000000, 35, false, 'Sunridge Capital Group', 14400000),
('Harbor View Industrial Park', 'Industrial', 'Seattle', 'WA', '98101', 67000000, 28, false, 'Pacific NW Industrial REIT', 38000000),
('The Lofts at Market Square', 'Mixed-Use', 'Denver', 'CO', '80201', 18500000, 55, true, 'Denver Urban Ventures', 13000000),
('Oakdale Shopping Center', 'Retail', 'Atlanta', 'GA', '30301', 31000000, 71, true, 'Southeast Retail Partners', 24000000),
('Coastal Pines Resort & Spa', 'Hospitality', 'Miami', 'FL', '33101', 89000000, 48, false, 'Coastal Hospitality Holdings', 52000000),
('Northgate Medical Plaza', 'Medical Office', 'Minneapolis', 'MN', '55401', 22000000, 22, false, 'Northgate Health Realty', 12000000),
('Riverfront Data Center', 'Data Center', 'Columbus', 'OH', '43201', 145000000, 18, false, 'Digital Backbone Corp', 80000000),
('Heritage Warehouse District', 'Industrial', 'Memphis', 'TN', '38101', 14000000, 39, true, 'Mid-South Logistics LLC', 9800000),
('Skyline Residences Tower', 'Multifamily', 'Dallas', 'TX', '75201', 76000000, 32, false, 'Skyline Apartment REIT', 45000000),
('Pioneer Square Creative Hub', 'Creative Office', 'Portland', 'OR', '97201', 28000000, 44, false, 'Pacific Creative Properties', 16000000),
('GreenAcres Business Park', 'Suburban Office', 'Nashville', 'TN', '37201', 19000000, 61, true, 'GreenAcres Holdings', 15000000),
('Lakewood Commons Retail', 'Retail Strip', 'Cleveland', 'OH', '44101', 8500000, 78, true, 'Lakewood Commerce LLC', 7000000),
('Innovation District Lab Campus', 'Life Science', 'Boston', 'MA', '02101', 220000000, 15, false, 'BioReal Estate Trust', 110000000),
('Desert Ridge Distribution Hub', 'Logistics', 'Phoenix', 'AZ', '85001', 41000000, 31, false, 'Southwest Logistics REIT', 24000000);

-- ============================================================
-- 11) PRIVATE COMPANIES (privatecreditintel)
-- ============================================================
INSERT INTO private_companies (company_name, industry, state, founded_year, employee_count, revenue_estimate, credit_risk_score, delinquency_flag, payment_history, credit_utilization, ucc_filings) VALUES
('Ironside Manufacturing LLC', 'Manufacturing', 'OH', 2008, 280, 42000000, 38, false, 'Good — 48 months on-time', 0.35, 'UCC-1 filed 2020-03-01: Equipment financing'),
('BlueStar Restaurants Group', 'Food & Beverage', 'CA', 2015, 420, 28000000, 72, true, 'Poor — 3 missed payments 2023', 0.89, 'UCC-1 filed 2022-07-15: Revolving credit'),
('PrecisionBuild Contractors', 'Construction', 'TX', 2011, 165, 55000000, 44, false, 'Good — 36 months on-time', 0.42, 'UCC-1 filed 2019-11-01: Equipment leases'),
('CloverLeaf Farms Inc', 'Agriculture', 'IA', 2001, 85, 18000000, 29, false, 'Excellent — 10yr history', 0.21, 'None'),
('Nexus Staffing Solutions', 'Professional Services', 'IL', 2014, 55, 12000000, 66, false, 'Fair — 1 late payment 2022', 0.71, 'UCC-1 filed 2021-05-10: AR financing'),
('Summit Auto Dealers', 'Automotive', 'CO', 2009, 198, 95000000, 51, false, 'Good — occasional delays', 0.48, 'UCC-1 filed 2018-09-01: Flooring line'),
('Harbor Freight Logistics', 'Transportation', 'FL', 2006, 340, 67000000, 57, true, 'Poor — payment dispute 2023', 0.77, 'Multiple UCCs, $14M in liens'),
('TechRepair Networks', 'Technology Services', 'WA', 2017, 42, 8500000, 41, false, 'Good — 24 months on-time', 0.38, 'None'),
('Alpine Ski Resorts', 'Hospitality', 'CO', 2003, 520, 34000000, 63, false, 'Fair — seasonal cash flow', 0.68, 'UCC-1 filed 2020-12-01: Snowmaking equipment'),
('MedSupply Distributors', 'Healthcare', 'PA', 2012, 125, 72000000, 33, false, 'Good — strong payment history', 0.29, 'UCC-1 filed 2022-01-15: Warehouse equipment'),
('Cascade Media Group', 'Media & Advertising', 'OR', 2016, 68, 11000000, 81, true, 'Very poor — collections 2023', 0.94, 'Judgment liens $2.1M, multiple UCCs'),
('GreenPath Landscaping', 'Environmental Services', 'MN', 2010, 95, 9200000, 47, false, 'Good — minor delays spring seasons', 0.44, 'None'),
('Fusion Fitness Centers', 'Health & Wellness', 'GA', 2013, 215, 22000000, 74, true, 'Poor — post-COVID restructure', 0.86, 'UCC-1 filed 2021-08-01: Equipment, fixtures'),
('Premier Insurance Agencies', 'Insurance', 'NY', 2008, 88, 14000000, 36, false, 'Good — 60 month history', 0.31, 'None'),
('Coastal Seafood Co', 'Food Processing', 'ME', 2000, 145, 31000000, 52, false, 'Good — seasonal patterns', 0.55, 'UCC-1 filed 2023-02-01: Cold storage equipment');

-- ============================================================
-- 12) ORGANIZATIONS (cyberintel)
-- ============================================================
INSERT INTO organizations (organization_name, industry, employee_count, country, tech_stack, security_posture_score, attack_surface_score, breach_count_12m, open_ports, exposed_services, cve_list) VALUES
('GlobalBank Financial Services', 'Finance', 45000, 'US', 'Java, Oracle, Mainframe, Palo Alto', 82, 41, 0, 12, 'HTTPS, SFTP, VPN', NULL),
('HealthNet Hospital System', 'Healthcare', 8200, 'US', 'Epic, Windows, VMware, Cisco', 61, 67, 2, 28, 'HTTPS, RDP (internal), HL7', 'CVE-2023-4966, CVE-2024-1234'),
('MetroCity Government', 'Government', 3500, 'US', 'Microsoft 365, SAP, Legacy COBOL', 44, 79, 3, 45, 'HTTP, HTTPS, Telnet (legacy)', 'CVE-2023-36884, CVE-2024-21413, CVE-2023-44487'),
('SupplyChain Logistics Inc', 'Logistics', 12000, 'Germany', 'SAP, AWS, Docker, Kubernetes', 73, 52, 1, 18, 'HTTPS, API Gateway, EDI', 'CVE-2024-3400'),
('Eduvate University', 'Education', 6800, 'UK', 'Moodle, Office 365, Ubuntu, AWS', 55, 61, 1, 32, 'HTTP, HTTPS, SSH, SMTP', 'CVE-2024-1086'),
('RetailMax Corp', 'Retail', 28000, 'US', 'Oracle Retail, Azure, Splunk, F5', 78, 44, 0, 15, 'HTTPS, POS protocols', NULL),
('TelecomEast', 'Telecommunications', 65000, 'India', 'Custom BSS/OSS, Linux, Juniper', 67, 71, 2, 22, 'BGP, HTTPS, SS7', 'CVE-2023-29552, CVE-2024-6387'),
('EnergyGrid West', 'Energy & Utilities', 4200, 'US', 'SCADA, OT/IT, Claroty, Fortinet', 71, 83, 0, 8, 'HTTPS, Modbus, DNP3', NULL),
('PharmaBiotech Ltd', 'Pharmaceuticals', 15000, 'Switzerland', 'SAP, Veeva, Azure AD, CrowdStrike', 88, 35, 0, 9, 'HTTPS, API', NULL),
('StartupHub Accelerator', 'Technology', 120, 'US', 'AWS, GitHub, Slack, GSuite', 38, 91, 4, 67, 'HTTPS, SSH, Multiple dev ports', 'CVE-2024-3094, CVE-2024-4577, CVE-2024-24576, CVE-2023-48795'),
('MediaGlobe Broadcasting', 'Media', 9500, 'France', 'VMware, Windows Server, Akamai', 65, 58, 1, 21, 'HTTPS, RTMP, CDN endpoints', 'CVE-2024-30051'),
('AutoLux Manufacturers', 'Automotive', 32000, 'Japan', 'SAP, Siemens PLM, Windows, Cisco', 79, 46, 0, 14, 'HTTPS, VPN, OPC-UA', NULL),
('AeroDefense Systems', 'Aerospace & Defense', 18000, 'US', 'Classified stack, Zero Trust, CMMC L3', 95, 22, 0, 4, 'Classified, VPN only', NULL),
('RegionalBank Midwest', 'Finance', 1800, 'US', 'Jack Henry, Windows, Barracuda', 59, 68, 2, 31, 'HTTPS, SFTP, Online banking APIs', 'CVE-2023-34362, CVE-2024-21762'),
('CloudSoft SaaS Co', 'Technology', 850, 'US', 'AWS, React, Node.js, Snyk, Datadog', 84, 39, 0, 11, 'HTTPS, GraphQL API', NULL);

-- ============================================================
-- 13) DRUG PROGRAMS (biopharmintel)
-- ============================================================
INSERT INTO drug_programs (program_name, phase, development_status, mechanism_of_action, modality, indication, disease_area, sponsor_company, deal_history) VALUES
('AZN-7419 (Datopotamab Deruxtecan)', 'Phase 3', 'active', 'TROP2-directed ADC', 'Antibody-Drug Conjugate', 'HR+/HER2- Breast Cancer', 'Oncology', 'AstraZeneca + Daiichi Sankyo', '$6B collaboration AZ-DSC 2023'),
('NVS-3281 (Ipetrodostat)', 'Phase 2', 'active', 'IDO1 inhibitor', 'Small Molecule', 'Solid Tumors', 'Oncology', 'Novartis', NULL),
('LLY-4892 (Tirzepatide SC Weekly)', 'Phase 3', 'active', 'GIP/GLP-1 dual agonist', 'Peptide', 'Obesity (adults)', 'Metabolic Disease', 'Eli Lilly', 'Approved T2D, obesity NDA filed 2024'),
('PFE-8801 (Elranatamab)', 'Phase 2', 'active', 'BCMA x CD3 bispecific', 'Bispecific Antibody', 'Relapsed/Refractory Multiple Myeloma', 'Hematology', 'Pfizer', 'Priority review 2023'),
('REGN-7945 (Itepekimab)', 'Phase 3', 'active', 'Anti-IL-33 mAb', 'Monoclonal Antibody', 'COPD', 'Respiratory', 'Regeneron + Sanofi', 'COPD phase 3 initiated 2022'),
('JNJ-9920 (Nipocalimab)', 'Phase 3', 'active', 'FcRn antagonist', 'Monoclonal Antibody', 'Hemolytic Disease of Fetus/Newborn', 'Rare Disease', 'Johnson & Johnson', 'Breakthrough designation FDA 2023'),
('ABBV-3168 (Lutikizumab)', 'Phase 2', 'active', 'IL-1α/β dual inhibitor', 'Bispecific Antibody', 'Osteoarthritis Pain', 'Musculoskeletal', 'AbbVie', NULL),
('MRK-4119 (Opevesostat)', 'Phase 2', 'active', 'CYP11A1 inhibitor', 'Small Molecule', 'Metastatic Prostate Cancer', 'Oncology', 'Merck KGaA', NULL),
('ALNY-3301 (Zilebesiran)', 'Phase 3', 'active', 'Hepatic AGT siRNA', 'RNAi Therapeutic', 'Hypertension', 'Cardiovascular', 'Alnylam Pharmaceuticals', 'KARDIA-3 phase 3 2024'),
('BMY-9847 (Alnuctamab)', 'Phase 1/2', 'active', 'BCMA x CD3 bispecific', 'Bispecific Antibody', 'Multiple Myeloma', 'Hematology', 'Bristol-Myers Squibb', NULL),
('VRTX-4820 (VX-522)', 'Phase 1', 'active', 'CFTR mRNA therapy', 'mRNA + Lipid Nanoparticle', 'Cystic Fibrosis (minimal function)', 'Respiratory', 'Vertex Pharmaceuticals', 'IND filed 2023'),
('GILD-6612 (Bulevirtide)', 'Phase 3', 'active', 'HBV/HDV entry inhibitor', 'Lipopeptide', 'Hepatitis Delta', 'Infectious Disease', 'Gilead Sciences', 'EU conditional approval 2020'),
('SNY-2219 (Rilzabrutinib)', 'Phase 3', 'active', 'Covalent reversible BTK inhibitor', 'Small Molecule', 'Immune Thrombocytopenia', 'Hematology', 'Sanofi (via Principia)', '$3.7B Principia acquisition 2021'),
('AZN-5517 (Tremelimumab + Durvalumab)', 'Phase 3', 'active', 'CTLA-4 + PD-L1 dual checkpoint', 'Combination mAb', 'Hepatocellular Carcinoma', 'Oncology', 'AstraZeneca', 'HIMALAYA study positive OS 2022'),
('IONS-7824 (Eplontersen)', 'Phase 3', 'active', 'TTR antisense', 'Antisense Oligonucleotide', 'TTR Amyloid Cardiomyopathy', 'Rare Disease', 'Ionis + AstraZeneca', 'ATTR-ACT phase 3 ongoing');

-- ============================================================
-- 14) INDUSTRIAL FACILITIES (industrialintel)
-- ============================================================
INSERT INTO industrial_facilities (facility_name, facility_type, country, state, risk_score, is_expanding, compliance_events, production_capacity, certifications) VALUES
('Detroit Stamping Plant Alpha', 'Automotive Assembly', 'US', 'MI', 34, true, 1, '1,200 units/day', 'ISO 9001, IATF 16949, ISO 14001'),
('Shanghai Electronics Fab 3', 'Electronics Manufacturing', 'China', NULL, 61, true, 4, '500,000 PCBs/day', 'ISO 9001, IATF, RoHS'),
('Ruhr Valley Steel Works', 'Steel Production', 'Germany', NULL, 29, false, 2, '4,500 tons/day', 'ISO 9001, ISO 14001, ISO 45001'),
('Texas Chemical Complex', 'Chemical Processing', 'US', 'TX', 78, false, 8, '2,200 tons/month specialty chemicals', 'ISO 9001, OHSAS 18001, EPA RMP'),
('Ontario Auto Parts Facility', 'Auto Parts Manufacturing', 'Canada', 'ON', 22, true, 0, '750,000 parts/month', 'IATF 16949, ISO 9001, TS 16949'),
('Bangalore Pharma Plant', 'Pharmaceutical Manufacturing', 'India', NULL, 41, true, 3, '50M tablets/month', 'WHO-GMP, ISO 9001, US FDA registered'),
('Rotterdam Refinery Terminal', 'Petroleum Refining', 'Netherlands', NULL, 52, false, 5, '100,000 barrels/day', 'ISO 9001, ISO 14001, ISCC'),
('São Paulo Food Processing', 'Food Processing', 'Brazil', NULL, 47, false, 3, '200 tons/day', 'ISO 22000, BRC Global Standards, SIF'),
('Tennessee Aerospace Facility', 'Aerospace Manufacturing', 'US', 'TN', 18, true, 1, '12 engine assemblies/month', 'AS9100D, NADCAP, FAA Part 21'),
('Pune Engineering Works', 'Heavy Engineering', 'India', NULL, 38, true, 2, '800 units/month heavy machinery', 'ISO 9001, ASME, IBR'),
('Monterrey Maquiladora Hub', 'Contract Manufacturing', 'Mexico', NULL, 55, false, 4, '50,000 finished goods/day', 'ISO 9001, CTPAT, C-TPAT'),
('Lyon Semiconductor Fab', 'Semiconductor Manufacturing', 'France', NULL, 26, true, 1, '25,000 wafers/month', 'ISO 9001, ISO 14001, SEMI S2'),
('Gdansk Shipyard', 'Shipbuilding', 'Poland', NULL, 63, false, 6, '4 vessels/year', 'ISO 9001, Lloyd''s Register, DNV GL'),
('Auckland Dairy Processing', 'Food & Beverage', 'New Zealand', NULL, 19, true, 0, '500,000L milk/day', 'ISO 22000, Fonterra standards, HACCP'),
('Pittsburg Steel Minimill', 'Steel Mini-Mill', 'US', 'PA', 44, false, 3, '1,800 tons/day EAF steel', 'ISO 9001, ISO 14001, ISO 45001');

-- ============================================================
-- 15) GOV OPPORTUNITIES (govintel)
-- ============================================================
INSERT INTO gov_opportunities (opportunity_title, agency, set_aside_type, naics_code, contract_type, status, posted_date, deadline, expected_award_date, award_amount, description) VALUES
('Enterprise Cloud Migration Services BPA', 'Department of Defense', 'None', '541512', 'IDIQ', 'open', '2025-11-01', '2026-03-15', '2026-05-01', 450000000, 'DOD enterprise cloud migration services, DevSecOps, and managed IT services'),
('AI/ML Research and Development BAA', 'DARPA', 'None', '541715', 'Cost-Plus-Fixed-Fee', 'open', '2025-12-01', '2026-04-01', '2026-07-15', 125000000, 'Fundamental AI research for autonomous systems and adversarial ML'),
('Community Health Worker Training Program', 'HHS - HRSA', 'SDVOSB', '611430', 'Firm-Fixed-Price', 'open', '2026-01-15', '2026-02-28', '2026-04-01', 8500000, 'Community health worker certification and training nationwide'),
('Border Infrastructure Surveillance Systems', 'DHS - CBP', 'None', '334511', 'Firm-Fixed-Price', 'open', '2025-10-15', '2026-03-01', '2026-06-01', 280000000, 'Integrated surveillance towers, sensors, and command systems'),
('Federal Fleet Electrification Program', 'GSA', 'WOSB', '811121', 'IDIQ', 'open', '2026-01-01', '2026-04-15', '2026-08-01', 67000000, 'EV charging infrastructure and fleet management for federal agencies'),
('Cybersecurity Assessment and Pen Testing', 'VA - OIT', 'SDVOSB', '541519', 'Time-and-Materials', 'open', '2026-01-20', '2026-02-25', '2026-03-15', 12000000, 'VA network security assessments, vulnerability scanning, pen testing'),
('NASA Lunar Gateway Life Support Systems', 'NASA', 'None', '336414', 'Cost-Plus-Incentive-Fee', 'open', '2025-09-01', '2026-05-30', '2026-12-01', 890000000, 'Life support and environmental control for lunar gateway station'),
('Healthcare IT Interoperability Solutions', 'HHS - ONC', 'SDVOSB', '541512', 'Firm-Fixed-Price', 'open', '2026-01-10', '2026-03-10', '2026-05-01', 34000000, 'FHIR-based interoperability platform for federal health data exchange'),
('DOE Grid Modernization Technical Assistance', 'DOE - OE', 'SDVOSB', '541330', 'Cost-Plus-Fixed-Fee', 'open', '2025-12-15', '2026-03-31', '2026-06-15', 78000000, 'Smart grid, microgrid, and grid resilience technical advisory'),
('State Department Language Training Services', 'DOS - FSI', 'SDVOSB', '611630', 'Firm-Fixed-Price', 'open', '2026-01-05', '2026-02-20', '2026-04-01', 22000000, 'Foreign language training for diplomatic personnel, 80+ languages'),
('FEMA Disaster Recovery Case Management', 'DHS - FEMA', 'WOSB', '624190', 'Time-and-Materials', 'open', '2026-01-08', '2026-02-22', '2026-03-30', 45000000, 'Disaster survivor case management, housing, and recovery tracking'),
('Army Corps Environmental Remediation', 'Army Corps of Engineers', 'HUBZone', '562910', 'Firm-Fixed-Price', 'open', '2025-11-20', '2026-03-20', '2026-07-01', 156000000, 'CERCLA remediation across 12 contaminated sites'),
('FAA NextGen Air Traffic Management', 'FAA', 'None', '488111', 'Cost-Plus-Award-Fee', 'open', '2025-10-01', '2026-04-30', '2026-09-01', 340000000, 'NextGen satellite-based navigation and ATC modernization'),
('NIH Clinical Trials Data Management', 'NIH - NCI', 'SDVOSB', '541512', 'Firm-Fixed-Price', 'open', '2026-01-12', '2026-02-26', '2026-04-01', 18000000, 'Clinical trials registry management, data integration, analytics'),
('HUD Affordable Housing Tech Platform', 'HUD', 'SDVOSB', '541511', 'Firm-Fixed-Price', 'open', '2026-01-18', '2026-03-05', '2026-05-15', 9500000, 'Digital platform for affordable housing applications and management');

-- ============================================================
-- 16) INSURANCE ACCOUNTS (insuranceintel)
-- ============================================================
INSERT INTO insurance_accounts (account_name, account_type, hq_state, state, founded_year, employee_count, compliance_score, lines_of_business, licenses, loss_ratio, combined_ratio, risk_rating) VALUES
('Meridian Casualty Insurance', 'carrier', 'CT', 'CT', 1952, 4200, 91, 'Commercial Auto, GL, WC, Umbrella', 'Licensed in 50 states + DC', 62.4, 94.1, 'A (Excellent)'),
('Pacific Brokers Alliance', 'broker', 'CA', 'CA', 2008, 185, 82, 'Property, Casualty, D&O, Cyber', 'Licensed in CA, OR, WA, NV, AZ', NULL, NULL, 'A- (Excellent)'),
('Northeast MGA Partners', 'mga', 'NY', 'NY', 2015, 68, 76, 'E&S Property, Specialty Liability', 'NY, NJ, CT, MA, PA', 71.2, 108.5, 'B+ (Good)'),
('Heartland Farm Insurance', 'carrier', 'IA', 'IA', 1945, 920, 88, 'Crop, Livestock, Farm Property, Agribusiness', 'Licensed in 28 Midwest/Plains states', 58.9, 92.3, 'A (Excellent)'),
('Coastal Risk Advisors', 'broker', 'FL', 'FL', 2012, 92, 71, 'Flood, Hurricane, Marine, Commercial Property', 'FL, GA, SC, NC, TX', NULL, NULL, 'A- (Excellent)'),
('Allied Reinsurance Group', 'reinsurer', 'NY', 'NY', 1988, 1450, 94, 'Treaty Pro-Rata, XL, Cat Bonds, Life Re', 'Globally licensed, NY domicile', 68.1, 98.7, 'AA- (Superior)'),
('TechGuard Specialty Insurance', 'carrier', 'TX', 'TX', 2017, 310, 85, 'Cyber, Tech E&O, Media Liability, D&O', 'Licensed in 50 states', 74.3, 112.8, 'A- (Excellent)'),
('Mainstreet Insurance Brokers', 'broker', 'IL', 'IL', 2001, 128, 79, 'SMB Property, GL, BOP, Workers Comp', 'IL, IN, WI, MO, MI', NULL, NULL, 'A (Excellent)'),
('Gulf Coast Energy Insurance', 'carrier', 'TX', 'TX', 1978, 680, 83, 'Energy Liability, Offshore, Environmental', 'TX, LA, offshore energy markets', 66.8, 101.4, 'A (Excellent)'),
('National Title & Surety', 'carrier', 'DC', 'DC', 1965, 2100, 90, 'Title Insurance, Contract Surety, License Bonds', 'Licensed nationally + territories', 38.2, 79.6, 'A+ (Superior)'),
('BlueStar Health Brokers', 'broker', 'OH', 'OH', 2006, 245, 77, 'Group Health, Dental, Vision, Life, Disability', 'OH, IN, KY, MI, PA', NULL, NULL, 'A (Excellent)'),
('Mountain West Captive', 'carrier', 'VT', 'VT', 2019, 12, 69, 'Captive (Parent: Ski Resorts Consortium)', 'VT domicile, single parent captive', 55.1, 88.3, 'N/R (Not Rated)'),
('Premier Aviation Underwriters', 'mga', 'GA', 'GA', 2010, 44, 88, 'Aviation Hull, Liability, UAV, Space', 'MGA authority, 12 carrier relationships', 61.4, 97.2, 'A (Excellent)'),
('Sovereign Life & Annuity', 'carrier', 'MN', 'MN', 1934, 5600, 93, 'Term Life, UL, Whole Life, Fixed Annuities', 'Licensed in 50 states + DC', 82.3, 105.1, 'A+ (Superior)'),
('Harbor Marine Specialists', 'broker', 'MA', 'MA', 1997, 55, 86, 'Ocean Marine, Inland Marine, Hull, P&I', 'MA, ME, NH, RI, CT, NY', NULL, NULL, 'A (Excellent)');
