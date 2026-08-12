const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2023-08-01',
  useCdn: false,
  token: 'skTtBwcmB7sXFQsoY2tEp07jWUctCSJ9M563EYsMPODHNNSNbWBKJj8Q4amxT6RPD0BV5k4NgXo3ViVFp'
});

const faqs = [
  "What is a brand strategy workshop?",
  "Who should participate in a branding workshop?",
  "How long does a brand strategy workshop take?",
  "Is a brand workshop only required for a complete rebrand?",
  "Does the workshop produce the final brand strategy?",
  "Can a brand workshop be used for personal branding?",
  "Can a brand workshop resolve disagreement among stakeholders?",
  "How is a SciArt-led brand workshop different?"
];

const block = (text, style = 'normal', marks = []) => ({
  _type: 'block',
  style,
  children: [{ _type: 'span', text, marks }]
});

const linkBlock = (text, url) => ({
  _type: 'block',
  style: 'normal',
  markDefs: [{ _type: 'link', _key: 'link1', href: url }],
  children: [{ _type: 'span', text, marks: ['link1'] }]
});

const bullet = (text) => ({
  _type: 'block',
  style: 'normal',
  listItem: 'bullet',
  level: 1,
  children: [{ _type: 'span', text, marks: [] }]
});

const numberBullet = (text) => ({
  _type: 'block',
  style: 'normal',
  listItem: 'number',
  level: 1,
  children: [{ _type: 'span', text, marks: [] }]
});

async function run() {
  console.log("Creating FAQs...");
  const faqIds = [];
  for (const q of faqs) {
    const res = await client.create({ _type: 'faq', question: q });
    faqIds.push(res._id);
  }

  console.log("Creating Journal Article...");
  
  const article = {
    _type: 'journalArticle',
    title: 'Brand Strategy Workshop: What We Learn Before Design',
    slug: {
      _type: 'slug',
      current: 'brand-strategy-workshop'
    },
    date: new Date().toISOString().split('T')[0],
    category: 'Insights',
    excerpt: 'Discover what PurpleBlue House learns in a brand strategy workshop before shaping positioning, thought leadership, identity and communication.',
    seoTitle: 'Brand Strategy Workshop: What We Learn Before Design',
    seoDescription: 'Discover what PurpleBlue House learns in a brand strategy workshop before shaping positioning, thought leadership, identity and communication.',
    seoKeywords: [
      'brand strategy workshop',
      'brand workshop',
      'brand discovery workshop',
      'branding workshop for startups',
      'brand positioning workshop',
      'brand strategy process',
      'personal branding workshop',
      'thought leadership strategy',
      'branding workshop in India'
    ],
    pageFaqs: faqIds.map(id => ({ _type: 'reference', _ref: id, _key: id })),
    body: [
      block("We Learn Before We Design: Inside a PurpleBlue House Brand Strategy Workshop", "h3"),
      block("A brand strategy workshop helps an organisation examine what it stands for, how it is currently perceived and what must change before strategy or design begins. At PurpleBlue House, a workshop is not a discussion about preferred colours, logo styles or visual references. It is a structured discovery process through which we understand the organisation’s ambition, audiences, competitive context, internal tensions and points of distinction. For personal brands, it also helps map expertise, thought leadership themes and public positioning. Design and communication begin later, once there is greater clarity about what the brand needs to mean."),
      
      block("What Is a Brand Strategy Workshop?", "h3"),
      block("A brand strategy workshop is a facilitated working session involving founders, leaders and selected stakeholders who hold important knowledge about an organisation or initiative."),
      block("The discussion is designed to uncover information that may not appear in a written brief. This includes differing perceptions of the brand, unspoken assumptions, internal priorities, audience expectations and future ambitions."),
      block("The purpose is not to reach instant agreement on every question. It is to bring the right questions, perspectives and tensions into the room before strategic and creative decisions are made."),
      
      block("Why Do We Conduct a Brand Workshop Before Designing?", "h3"),
      block("A request for a new logo, identity or website is not always a design problem."),
      block("The organisation may have outgrown its original positioning. Its services may have expanded without a clear architecture. Different leaders may describe the organisation differently. Its communication may focus on capabilities while audiences are looking for relevance, credibility or a clearer point of view."),
      block("Beginning with design under these circumstances can produce an attractive output without resolving the underlying confusion."),
      block("A brand workshop helps us determine:"),
      bullet("What has changed within the organisation"),
      bullet("What remains central and should be retained"),
      bullet("Why the existing brand no longer feels sufficient"),
      bullet("Which audiences matter most"),
      bullet("What the organisation wants to be known for"),
      bullet("What it can credibly claim"),
      bullet("Where internal viewpoints differ"),
      bullet("What the brand needs to enable next"),
      block("This allows design to respond to a defined strategic challenge rather than an incomplete creative brief."),
      
      block("What Happens Before the Brand Strategy Workshop?", "h3"),
      block("The learning process begins before everyone enters the room."),
      block("Depending on the project, PurpleBlue House may review existing presentations, websites, research, communication material, product information and internal documents. We also study the category to understand how competing organisations describe and present themselves."),
      block("In some cases, we conduct founder interviews, stakeholder conversations or discussions with experts and intended audiences. This provides internal and external context that can be tested during the workshop."),
      block("We also determine who needs to participate. A workshop becomes more useful when it includes people who understand different parts of the organisation, rather than only those responsible for marketing or design."),
      
      block("What Do We Learn Inside a PurpleBlue House Brand Workshop?", "h3"),
      block("The exercises change according to the organisation, sector and stage of evolution. The areas of enquiry usually include the following."),
      
      block("1. The Origin of the Organisation", "h4"),
      block("We begin by understanding why the organisation came into existence."),
      block("The founding story often reveals the original problem, belief or personal conviction behind the business. It can also help us distinguish between the reason the organisation started and the role it now needs to play."),
      block("Not every part of the origin story belongs in public communication. However, it helps us understand what the organisation is unwilling to compromise on."),
      
      block("2. The Ambition Beyond the Immediate Project", "h4"),
      block("A brand should support where an organisation is going, not simply document where it is today."),
      block("We therefore examine its next stage of growth. This may include entering a new market, attracting investment, reaching a different audience, launching new products, building institutional credibility or moving from a functional to a more aspirational position."),
      block("Without this context, an identity may become outdated soon after it is launched."),
      
      block("3. The Real Brand Problem", "h4"),
      block("The stated problem and the actual problem are not always the same."),
      block("A team may believe it needs a contemporary identity when the deeper issue is unclear positioning. It may ask for stronger communication when different departments are presenting conflicting versions of the organisation."),
      block("The workshop helps separate symptoms from causes."),
      
      block("4. The Audiences That Matter", "h4"),
      block("Most organisations do not communicate with one uniform audience."),
      block("A science-led company may need to speak to researchers, investors, partners, regulators and customers. A university initiative may engage students, faculty, industry leaders, policymakers and government stakeholders. Each audience arrives with a different level of knowledge and a different reason to trust the brand."),
      block("We identify the priority audiences and examine:"),
      bullet("What they already understand"),
      bullet("What they may misunderstand"),
      bullet("What they need from the organisation"),
      bullet("What could create confidence"),
      bullet("What could prevent engagement"),
      bullet("What the brand should help them recognise"),
      block("The objective is not to create a different brand for every audience. It is to build one coherent brand with appropriate points of entry."),
      
      block("5. Current and Desired Perception", "h4"),
      block("We ask participants to distinguish between how the organisation sees itself and how it may currently be perceived."),
      block("The gap between the two is often where the strategic opportunity lies."),
      block("An organisation may describe itself as innovative but appear conventional. It may be highly credible but communicate in a way that feels inaccessible. It may have expanded significantly while still being associated with one legacy product or service."),
      block("The workshop helps define the perception the brand must retain, change or build."),
      
      block("6. Differentiators and Proof", "h4"),
      block("Most organisations can produce a long list of strengths. Fewer can identify which strengths are genuinely distinctive."),
      block("We examine what the organisation does differently, why that difference matters and what evidence supports it. The evidence may come from intellectual property, specialist expertise, a proprietary process, patient outcomes, institutional relationships, research capability or a particular way of working."),
      block("A differentiator without proof becomes a claim. Proof without interpretation remains information. Brand strategy needs both."),
      
      block("7. Internal Tensions", "h4"),
      block("Some of the most valuable workshop insights emerge from disagreement."),
      block("One stakeholder may prioritise heritage while another wants the brand to signal change. One team may value technical depth while another believes communication must feel simpler and more human. A founder may want boldness while the wider institution remains cautious."),
      block("These tensions should not be hidden for the sake of quick consensus. They help us identify the balance the brand needs to achieve."),
      
      block("8. Personality and Expression", "h4"),
      block("Once the strategic foundations are clearer, we begin exploring how the brand should behave and express itself."),
      block("This may include questions around confidence, warmth, authority, imagination, precision, accessibility or cultural rootedness. Brand archetypes, verbal associations and visual references can support this discussion, but they are not treated as decorative personality tests."),
      block("The purpose is to establish criteria that can later guide tone of voice, identity and creative direction."),
      
      block("9. Thought Leadership and Personal Brand Direction", "h4"),
      block("Brand workshops can also be designed for founders, leaders, experts and public-facing professionals building a personal brand."),
      block("These sessions map the individual’s expertise, lived experience, convictions and distinctive point of view. We examine the subjects they can speak about with credibility, the audiences they want to influence and the reputation they want to build over time."),
      block("A personal branding workshop may help define:"),
      bullet("Core areas of expertise"),
      bullet("Thought leadership themes and content pillars"),
      bullet("Personal values and convictions"),
      bullet("Distinct perspectives within the individual’s field"),
      bullet("Priority audiences and platforms"),
      bullet("Signature stories, ideas and frameworks"),
      bullet("Tone of voice and public persona"),
      bullet("The relationship between the leader and the organisation’s brand"),
      block("The aim is not to manufacture visibility or turn every leader into a content creator. It is to create a coherent thought leadership direction grounded in what the person genuinely knows, believes and can contribute."),
      
      block("Where Does the SciArt Lens Enter the Workshop?", "h3"),
      block("For science, technology and innovation-led organisations, brand discovery cannot remain at the level of generic business questions."),
      block("The workshop must also explore:"),
      bullet("The underlying scientific or technical principle"),
      bullet("The transformation created by the innovation"),
      bullet("What audiences need to understand accurately"),
      bullet("Where simplification could become misleading"),
      bullet("The relationship between evidence and human relevance"),
      bullet("The cultural, social or institutional context around the innovation"),
      bullet("How complex knowledge can be translated through narrative and design"),
      block("This is where PurpleBlue House brings a SciArt lens to the process."),
      block("SciArt is not about making an organisation appear more scientific. It helps us examine how scientific knowledge, artistic interpretation, design and storytelling can work together to illuminate an idea without reducing its depth."),
      
      block("What a Brand Workshop Is Not?", "h3"),
      block("A PurpleBlue House brand workshop is not:"),
      bullet("A group vote on logos or colour palettes"),
      bullet("A substitute for research"),
      bullet("A motivational off-site"),
      bullet("A collection of activities without strategic purpose"),
      bullet("A guarantee that every participant will share the same opinion"),
      bullet("A process for designing the identity inside the room"),
      block("Participants contribute knowledge, experience and perspective. PurpleBlue House then analyses and synthesises the findings rather than converting every individual response directly into the strategy."),
      
      block("What Happens After the Workshop?", "h3"),
      block("The workshop produces raw strategic material, not a finished brand strategy."),
      block("After the session, we review the discussions, identify recurring themes and examine areas of contradiction. We compare internal perspectives with category research, stakeholder interviews and audience needs."),
      block("These findings may inform:"),
      bullet("The central brand problem"),
      bullet("Brand positioning"),
      bullet("Purpose, vision and mission"),
      bullet("Audience priorities"),
      bullet("Value proposition"),
      bullet("Brand personality and archetype"),
      bullet("Narrative and messaging"),
      bullet("Product or service architecture"),
      bullet("Personal brand positioning"),
      bullet("Thought leadership themes"),
      bullet("Naming and verbal identity"),
      bullet("Visual identity directions"),
      bullet("Communication and design systems"),
      block("The strategy then becomes a filter for future decisions. Instead of asking whether a design or content idea simply looks or sounds good, we can ask whether it accurately expresses the brand’s ambition, meaning and difference."),
      
      block("Brand Workshops in Practice", "h3"),
      block("The structure of each PurpleBlue House workshop changes according to the organisation and the problem being addressed."),
      
      block("Sayre Therapeutics", "h4"),
      block("For Sayre Therapeutics, PurpleBlue House combined stakeholder discovery with conversations involving healthcare professionals. The learning helped shape a brand direction connecting medical innovation, rare disease care and the human possibilities created by advanced therapies."),
      
      block("Arise Ventures", "h4"),
      block("For Arise Ventures, stakeholder interviews helped uncover the mindset behind the venture capital firm. The idea of backing bold founders subsequently informed a visual identity rooted in ripples, momentum and interconnectedness."),
      
      block("IIT Delhi: Two Initiatives with a SciArt Lens", "h4"),
      block("PurpleBlue House recently conducted brand strategy workshops for two initiatives at IIT Delhi, including the Centre of Excellence in Regulatory Affairs and Net Zero India."),
      block("Both initiatives operate at the intersection of research, institution-building and public relevance. The workshops used a SciArt lens to understand their scientific and academic foundations, map multiple stakeholder audiences and translate complex mandates into clear brand directions."),
      block("The process helped explore how each initiative could balance academic rigour, institutional credibility, accessibility and future-facing innovation before moving into narrative, identity and communication design."),
      block("The exercises and outputs differed across these projects, but each began by understanding the organisation, its knowledge and its larger purpose before deciding how it should be expressed."),
      
      block("When Is a Brand Strategy Workshop Useful?", "h3"),
      block("A workshop can be especially valuable when:"),
      bullet("A new organisation needs to define its brand foundations"),
      bullet("The business has evolved beyond its original identity"),
      bullet("Leadership teams describe the organisation differently"),
      bullet("A brand is entering a new market or category"),
      bullet("Several products or sub-brands need clearer architecture"),
      bullet("Communication feels fragmented across touchpoints"),
      bullet("A founder’s vision has not yet become a shared direction"),
      bullet("A scientific or technical idea is difficult to communicate"),
      bullet("A founder or expert wants to map their personal brand and thought leadership"),
      bullet("An organisation is preparing for a rebrand, launch or major phase of growth"),
      block("A workshop may also reveal that a complete rebrand is unnecessary. Sometimes the organisation needs clearer messaging, a refined system or stronger internal alignment rather than a wholly new identity."),
      
      block("The Work Before the Work", "h3"),
      block("The visible elements of a brand usually arrive towards the end of a much longer process."),
      block("Before the identity, website, campaign, presentation or thought leadership content comes the work of listening, questioning, mapping and deciding. A brand strategy workshop creates the space for that work to happen deliberately."),
      block("At PurpleBlue House, we do not begin by asking what the brand should look like. We begin by understanding what it needs to mean."),
      
      block("Internal Links", "h3"),
      linkBlock("Brand Boulevard", "/services/brand-boulevard"),
      linkBlock("SciArt Saga", "/services/sciart-saga"),
      linkBlock("About PurpleBlue House", "/about"),
      linkBlock("Brand Strategy and Consulting", "/services/brand-boulevard"),
      linkBlock("Personal Branding and Thought Leadership", "/services/brand-boulevard"),
      linkBlock("Sayre Therapeutics case study", "/case-studies/sayre-therapeutics"),
      linkBlock("Arise Ventures case study", "/case-studies/arise-ventures"),
      linkBlock("IIT Delhi Centre of Excellence in Regulatory Affairs case study", "/case-studies/cera-iit-delhi"),
      linkBlock("Net Zero India case study", "/case-studies/nzi"),
      linkBlock("Contact PurpleBlue House", "/contact")
    ]
  };

  const createdArticle = await client.create(article);
  console.log("Created article:", createdArticle._id);
  
  // Create or Update the document as Published right away so it is live
  // We can do this by creating a document without the `drafts.` prefix
  // client.create() without an ID makes it a published document. 
}

run().catch(console.error);
