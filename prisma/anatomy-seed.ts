// Anatomy SRS: one starter page per body system, saved as DRAFT. A content reviewer must check the text, add
// licensed diagrams and approve each page before the public sees it. References were checked to exist on 2026-12-12.
import type { PrismaClient } from "@prisma/client";

const SEER = "https://training.seer.cancer.gov/anatomy";
type Seed = { slug: string; title: string; summary: string; body: string; parts: string; sources: string; sort: number };

export const ANATOMY_DRAFTS: Seed[] = [
  {
    slug: "digestive-system", sort: 1, title: "Digestive system",
    summary: "The organs that take in food, break it down, absorb nutrients and remove waste.",
    body: "The digestive system is a long tube running from the mouth to the anus, together with organs that add digestive juices to it.\n\nFood is broken down mechanically by chewing and by the muscular walls of the stomach and intestines, and chemically by enzymes, acid and bile. Most nutrients are absorbed in the small intestine. The large intestine absorbs water and forms stool.\n\n## Helper organs\n\nThe liver makes bile, the gallbladder stores it, and the pancreas makes enzymes that are released into the small intestine.",
    parts: "Mouth: chewing and saliva begin digestion\nOesophagus: muscular tube carrying food to the stomach\nStomach: mixes food with acid and enzymes\nSmall intestine: main site of digestion and absorption\nLarge intestine: absorbs water and forms stool\nLiver: makes bile and processes nutrients\nGallbladder: stores bile\nPancreas: makes digestive enzymes and hormones",
    sources: `NCI SEER Training Modules – Digestive System: ${SEER}/digestive/`,
  },
  {
    slug: "male-reproductive-system", sort: 2, title: "Male reproductive system",
    summary: "The organs that produce sperm and male sex hormones, shown in a plain educational style.",
    body: "The male reproductive system produces sperm and the hormone testosterone.\n\nSperm are made in the testes, mature in the epididymis and travel through the vas deferens. Fluid from the seminal vesicles and prostate gland joins them to form semen, which leaves the body through the urethra.\n\n## Hormones\n\nTestosterone, made mainly in the testes, supports the development of male characteristics and sperm production.",
    parts: "Testes: produce sperm and testosterone\nEpididymis: where sperm mature and are stored\nVas deferens: carries sperm towards the urethra\nSeminal vesicles: add fluid to semen\nProstate gland: adds fluid to semen\nUrethra: carries urine and semen out of the body\nPenis: external organ containing the urethra\nScrotum: skin pouch holding the testes",
    sources: `NCI SEER Training Modules – Male Reproductive System: ${SEER}/reproductive/male/`,
  },
  {
    slug: "female-reproductive-system", sort: 3, title: "Female reproductive system",
    summary: "The organs that produce eggs and female sex hormones and support pregnancy, shown in a plain educational style.",
    body: "The female reproductive system produces eggs (ova) and the hormones oestrogen and progesterone, and supports a pregnancy.\n\nAn egg released from an ovary travels along a fallopian tube towards the uterus. The lining of the uterus thickens each cycle and is shed during menstruation if no pregnancy occurs. The cervix connects the uterus to the vagina.\n\n## Hormones\n\nThe ovaries release hormones that control the menstrual cycle and support pregnancy.",
    parts: "Ovaries: release eggs and hormones\nFallopian tubes: carry eggs from the ovaries to the uterus\nUterus: muscular organ where a pregnancy develops\nEndometrium: lining of the uterus\nCervix: lower part of the uterus opening into the vagina\nVagina: muscular passage to the outside of the body\nVulva: external genital structures",
    sources: `NCI SEER Training Modules – Female Reproductive System: ${SEER}/reproductive/female/`,
  },
  {
    slug: "skeletal-system", sort: 4, title: "Skeletal system and joints",
    summary: "The bones and joints that support the body, protect organs and allow movement.",
    body: "The adult skeleton has about 206 bones. It supports the body, protects organs such as the brain, heart and lungs, stores minerals and contains bone marrow, where blood cells are made.\n\nJoints are where bones meet. Many, such as the knee and hip, are synovial joints: the bone ends are covered with smooth cartilage and enclosed in a capsule containing lubricating fluid. Ligaments connect bone to bone and keep joints stable.",
    parts: "Skull: protects the brain\nRibs: protect the heart and lungs\nPelvis: supports the body's weight and protects pelvic organs\nFemur: thigh bone, the longest bone\nCartilage: smooth covering of bone ends in a joint\nLigaments: connect bone to bone\nBone marrow: makes blood cells",
    sources: `NCI SEER Training Modules – Skeletal System: ${SEER}/skeletal/`,
  },
  {
    slug: "muscular-system", sort: 5, title: "Muscular system",
    summary: "The muscles that move the body, keep posture and power the heart and internal organs.",
    body: "There are three kinds of muscle. Skeletal muscle is attached to bones by tendons and moves the body under conscious control. Smooth muscle lines internal organs such as the intestines and blood vessels. Cardiac muscle forms the heart.\n\nSkeletal muscles work in pairs: as one contracts, the opposite muscle relaxes. Muscle also produces heat and helps keep joints stable.",
    parts: "Skeletal muscle: moves bones under voluntary control\nSmooth muscle: in the walls of organs and blood vessels\nCardiac muscle: the heart wall\nTendons: connect muscle to bone\nQuadriceps: front of the thigh, straightens the knee\nHamstrings: back of the thigh, bends the knee",
    sources: `NCI SEER Training Modules – Muscular System: ${SEER}/muscular/`,
  },
  {
    slug: "spine", sort: 6, title: "Spine",
    summary: "The column of vertebrae that supports the body, allows bending and protects the spinal cord.",
    body: "The spine (vertebral column) is made of stacked bones called vertebrae, separated by intervertebral discs that absorb shock.\n\nIt is divided into the cervical (neck), thoracic (upper back), lumbar (lower back), sacral and coccygeal regions. Its natural curves help balance the body. The spinal cord runs through a canal inside the vertebrae, and spinal nerves leave between them.",
    parts: "Cervical vertebrae: seven bones of the neck\nThoracic vertebrae: twelve bones of the upper back, joined to the ribs\nLumbar vertebrae: five bones of the lower back\nSacrum: fused bones joining the spine to the pelvis\nCoccyx: tailbone\nIntervertebral discs: cushions between vertebrae\nSpinal cord: nerve pathway protected inside the spine",
    sources: `NCI SEER Training Modules – Axial Skeleton: ${SEER}/skeletal/divisions/axial.html`,
  },
  {
    slug: "respiratory-system", sort: 7, title: "Respiratory system",
    summary: "The airways and lungs that bring oxygen into the body and remove carbon dioxide.",
    body: "Air enters through the nose and mouth, passes the pharynx and larynx, and travels down the trachea, which divides into the bronchi. These branch into smaller airways ending in tiny air sacs called alveoli.\n\nIn the alveoli, oxygen passes into the blood and carbon dioxide passes out to be breathed away. The diaphragm, a dome-shaped muscle under the lungs, does most of the work of breathing.",
    parts: "Nose and nasal cavity: warm and filter air\nPharynx: throat\nLarynx: voice box\nTrachea: windpipe\nBronchi: airways into each lung\nLungs: organs of gas exchange\nAlveoli: tiny air sacs\nDiaphragm: main breathing muscle",
    sources: `NCI SEER Training Modules – Respiratory System: ${SEER}/respiratory/`,
  },
  {
    slug: "cardiovascular-system", sort: 8, title: "Cardiovascular system",
    summary: "The heart and blood vessels that carry blood, oxygen and nutrients around the body.",
    body: "The heart is a muscular pump with four chambers: two atria and two ventricles. The right side pumps blood to the lungs to collect oxygen; the left side pumps oxygen-rich blood to the rest of the body.\n\nArteries carry blood away from the heart, veins return it, and capillaries are the tiny vessels where oxygen and nutrients pass into the tissues. Valves keep blood flowing in one direction.",
    parts: "Heart: four-chambered muscular pump\nAtria: upper chambers that receive blood\nVentricles: lower chambers that pump blood out\nHeart valves: keep blood flowing one way\nAorta: the body's main artery\nArteries: carry blood away from the heart\nVeins: return blood to the heart\nCapillaries: exchange with the tissues",
    sources: `NCI SEER Training Modules – Cardiovascular System: ${SEER}/cardiovascular/`,
  },
  {
    slug: "urinary-system", sort: 9, title: "Urinary system",
    summary: "The kidneys and urinary tract, which filter the blood and remove waste as urine.",
    body: "The two kidneys filter the blood, removing waste products and extra water to make urine. They also help control blood pressure and the balance of salts in the body.\n\nUrine travels from each kidney down a ureter to the bladder, where it is stored, and leaves the body through the urethra.",
    parts: "Kidneys: filter blood and make urine\nUreters: carry urine to the bladder\nBladder: stores urine\nUrethra: carries urine out of the body\nNephrons: tiny filtering units in the kidneys",
    sources: `NCI SEER Training Modules – Urinary System: ${SEER}/urinary/`,
  },
  {
    slug: "endocrine-system", sort: 10, title: "Endocrine system",
    summary: "The glands that release hormones into the blood to control growth, energy use and many body processes.",
    body: "Endocrine glands release hormones, chemical messengers carried in the blood to other organs.\n\nThe pituitary gland at the base of the brain controls several other glands. The thyroid gland in the neck affects how the body uses energy. The adrenal glands above the kidneys make hormones involved in the stress response, and the pancreas makes insulin and glucagon, which control blood sugar.",
    parts: "Hypothalamus: links the nervous and endocrine systems\nPituitary gland: controls several other glands\nThyroid gland: affects energy use\nParathyroid glands: control calcium levels\nAdrenal glands: stress hormones\nPancreas: insulin and glucagon\nOvaries and testes: sex hormones",
    sources: `NCI SEER Training Modules – Endocrine System: ${SEER}/endocrine/`,
  },
  {
    slug: "nervous-system", sort: 11, title: "Nervous system",
    summary: "The brain, spinal cord and nerves that sense, think, and control movement and body functions.",
    body: "The central nervous system is the brain and spinal cord. The peripheral nervous system is the network of nerves that connects them to the rest of the body.\n\nSensory nerves carry information such as touch and pain towards the brain; motor nerves carry signals to the muscles. The autonomic nervous system controls functions we do not consciously direct, such as heart rate and digestion.",
    parts: "Brain: controls thought, senses and movement\nCerebrum: largest part of the brain\nCerebellum: balance and coordination\nBrainstem: breathing and heart rate\nSpinal cord: main pathway between brain and body\nPeripheral nerves: connect the spinal cord to the body\nNeurons: nerve cells",
    sources: `NCI SEER Training Modules – Nervous System: ${SEER}/nervous/`,
  },
  {
    slug: "skin-and-hair", sort: 12, title: "Skin and hair",
    summary: "The skin, hair and nails, which protect the body, help control temperature and sense touch.",
    body: "The skin is the body's largest organ. Its outer layer, the epidermis, forms a protective barrier and contains cells that give skin its colour. The dermis beneath contains blood vessels, nerves, sweat glands and hair follicles. Below that is a layer of fat.\n\nHair grows from follicles in the dermis, and oil glands keep the skin and hair supple. Sweating and changes in blood flow help control body temperature.",
    parts: "Epidermis: outer protective layer\nDermis: contains vessels, nerves and glands\nSubcutaneous fat: insulation and cushioning\nHair follicle: where hair grows\nSebaceous gland: makes oil\nSweat gland: helps control temperature\nNails: protect the tips of fingers and toes",
    sources: "MedlinePlus (US National Library of Medicine) – Skin Conditions: https://medlineplus.gov/skinconditions.html\nMedlinePlus – Hair Problems: https://medlineplus.gov/hairproblems.html",
  },
  {
    slug: "eye-and-ear", sort: 13, title: "Eye and ear",
    summary: "The organs of sight, hearing and balance.",
    body: "Light enters the eye through the cornea and pupil and is focused by the lens onto the retina, which turns it into nerve signals carried to the brain by the optic nerve.\n\nSound passes through the outer ear canal to the eardrum and is carried by three tiny bones in the middle ear to the cochlea in the inner ear, which sends signals to the brain. The inner ear also contains the organs of balance.",
    parts: "Cornea: clear front window of the eye\nIris and pupil: control how much light enters\nLens: focuses light\nRetina: light-sensitive layer\nOptic nerve: carries signals to the brain\nEardrum: vibrates with sound\nMiddle ear bones: carry vibrations\nCochlea: organ of hearing\nSemicircular canals: organs of balance",
    sources: "MedlinePlus (US National Library of Medicine) – Eye Diseases: https://medlineplus.gov/eyediseases.html\nMedlinePlus – Ear Disorders: https://medlineplus.gov/eardisorders.html",
  },
];

/** Idempotent: creates each system page once, as a DRAFT for review. */
export async function seedAnatomy(db: PrismaClient) {
  for (const p of ANATOMY_DRAFTS) {
    if (await db.anatomyPage.findUnique({ where: { slug: p.slug } })) continue;
    await db.anatomyPage.create({ data: { ...p, kind: "SYSTEM", system: p.slug, status: "DRAFT", authorName: "PARMSUKH content team" } });
  }
}
