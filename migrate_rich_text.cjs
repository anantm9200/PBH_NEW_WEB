const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2023-08-01',
  useCdn: false,
  token: 'skTtBwcmB7sXFQsoY2tEp07jWUctCSJ9M563EYsMPODHNNSNbWBKJj8Q4amxT6RPD0BV5k4NgXo3ViVFp'
});

const faqsBrandStudio = [
  "What is a brand communication studio?",
  "What is the difference between a branding studio and an agency?",
  "Is a creative studio suitable for an early-stage startup?",
  "Does PurpleBlue House only work with science-led companies?",
  "When should a company engage a brand strategy studio?"
];

const faqsSciArt = [
  "What does SciArt mean?",
  "Is SciArt only relevant to scientific organisations?",
  "Is SciArt a visual style?",
  "How can SciArt help a deep-tech company?",
  "Does SciArt simplify scientific information?",
  "Which brand touchpoints can use SciArt?",
  "How does PurpleBlue House use SciArt?"
];

// Helper to create basic block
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

async function run() {
  console.log("Creating FAQs...");
  const brandStudioFaqIds = [];
  for (const q of faqsBrandStudio) {
    const res = await client.create({ _type: 'faq', question: q });
    brandStudioFaqIds.push(res._id);
  }

  const sciArtFaqIds = [];
  for (const q of faqsSciArt) {
    const res = await client.create({ _type: 'faq', question: q });
    sciArtFaqIds.push(res._id);
  }

  console.log("Updating Brand Communication Studio...");
  await client.patch('brand-communication-studio')
    .set({
      body: [
        block("Why Do We Call Ourselves a Brand Communication Studio, Not an Agency?", "h3"),
        block("A brand communication studio works closely with an organisation to understand its ideas, define its strategic direction and shape how the brand is experienced across different touchpoints. PurpleBlue House operates as a studio because our role is not limited to executing communication requirements. We work alongside founders, innovators and institutions to decode complexity, identify the central brand problem and build a connected system of strategy, identity, storytelling and design. The distinction matters because breakthrough ideas rarely need more content alone. They need clarity, interpretation and sustained creative involvement."),
        block("What Is a Brand Communication Studio?", "h3"),
        block("A brand communication studio brings strategy, narrative and design into one connected process."),
        block("Instead of treating a logo, website, campaign, presentation or social media page as separate deliverables, a studio examines the thinking that should connect them. This begins with understanding the organisation, its audience, its competitive context and the perception it wants to build."),
        block("At PurpleBlue House, this process often starts with a workshop, research or a brand audit. The objective is to understand the idea before deciding how it should look or sound."),
        block("How Is a Creative Studio Different from an Agency?", "h3"),
        block("The difference is not simply about size. It is about the nature of the relationship and the depth of involvement."),
        bullet("Traditional agency model often receives a defined brief. A Studio model frequently helps define the brief."),
        bullet("An agency focuses on communication execution. A studio connects strategy, storytelling and design."),
        bullet("An agency may work through separate departments. A studio builds through close interdisciplinary collaboration."),
        bullet("An agency usually responds to individual requirements. A studio examines the larger brand system."),
        block("An agency may be the right partner when an organisation needs high-volume or recurring execution against an established direction. A studio becomes valuable when the direction itself needs to be discovered, clarified or reimagined."),
        block("Why Does This Distinction Matter for Innovators?", "h3"),
        block("Breakthrough innovators frequently work with ideas that are technical, unfamiliar or difficult to explain. The product may be strong, but its meaning is not always immediately clear to investors, customers, partners or the wider public."),
        block("In such cases, communication cannot begin with aesthetics alone. It must begin by answering a few fundamental questions:"),
        bullet("What is the real breakthrough?"),
        bullet("Why should the audience care?"),
        bullet("What makes the idea credible?"),
        bullet("How should the brand be understood and remembered?"),
        block("A brand strategy studio helps translate the answers into a coherent narrative and visual system without diluting the complexity of the innovation."),
        block("How PurpleBlue House Works as a Studio", "h3"),
        block("PurpleBlue House works at the intersection of brand strategy, communication and design. Our SciArt philosophy, where science meets art to illuminate ideas, continues to influence how we approach complex subjects."),
        block("Our work may include:"),
        bullet("Decoding the innovation or central brand idea"),
        bullet("Conducting founder and stakeholder workshops"),
        bullet("Building positioning and brand narratives"),
        bullet("Developing visual identity and design systems"),
        bullet("Translating strategy across websites, decks, campaigns and experiences"),
        bullet("Creating communication formats for different audiences"),
        block("The scope changes from project to project. The underlying approach remains consistent: understand deeply, define clearly and express meaningfully."),
        block("When Should You Work with a Branding Studio?", "h3"),
        block("A studio may be the right partner when:"),
        bullet("Your innovation is difficult to explain"),
        bullet("Your product has evolved, but your brand has not"),
        bullet("Your communication feels fragmented across platforms"),
        bullet("You are entering a new category or market"),
        bullet("You need strategic clarity before beginning design"),
        bullet("You want a partner who can challenge the brief, not only execute it"),
        block("The objective is not to replace every specialist or execution partner. It is to create the strategic and creative foundation that allows all future communication to remain coherent."),
        block("Why We Choose the Word “Studio”", "h3"),
        block("“Studio” reflects how we think, collaborate and make."),
        block("It allows space for research, dialogue, experimentation and interdisciplinary thinking. It also reflects the level of responsibility we take for the work. We are not positioned outside the organisation waiting for instructions. We work closely with the people building the idea."),
        block("PurpleBlue House is a Brand Communication Studio for breakthrough innovators because bold innovations deserve more than visibility. They deserve clarity, character and bold storytelling."),
        block("Internal Links", "h3"),
        linkBlock("Brand Boulevard", "/services/brand-boulevard"),
        linkBlock("SciArt Saga", "/services/sciart-saga"),
        linkBlock("Case Studies", "/case-studies"),
        linkBlock("About PurpleBlue House", "/about"),
        linkBlock("Contact", "/contact"),
      ],
      pageFaqs: brandStudioFaqIds.map(id => ({ _type: 'reference', _ref: id, _key: id }))
    })
    .commit();

  console.log("Updating SciArt for Brands...");
  await client.patch('sciart-for-brands')
    .set({
      body: [
        block("What Is SciArt for Brands, and Why Does It Matter?", "h3"),
        block("SciArt for brands brings scientific thinking and artistic expression together to illuminate complex ideas. At PurpleBlue House, SciArt is not about making a brand look “science-y” through molecule motifs, laboratory imagery or futuristic graphics. It begins with understanding the science, system, technology or research behind an innovation, then finding the clearest and most meaningful way to communicate it. Science contributes evidence, rigour and systems thinking. Art contributes interpretation, imagination and emotional connection. Together, they help breakthrough ideas move beyond specialist circles without losing their depth, accuracy or distinctiveness."),
        block("What Is SciArt?", "h3"),
        block("SciArt exists at the intersection of science and art. It brings research, technology, design, storytelling and creative interpretation into a shared process."),
        block("For a brand, this could mean translating a biological process into a visual identity, transforming environmental research into a public campaign or using spatial design to make scientific learning more engaging."),
        block("The purpose is not to decorate science. It is to reveal what is significant within it."),
        block("SciArt Is Not Just Being “Science-y”", "h3"),
        block("A brand does not become SciArt-led simply by using:"),
        bullet("Molecules, atoms or DNA patterns"),
        bullet("Laboratory photographs"),
        bullet("Technical diagrams without explanation"),
        bullet("Futuristic typography and gradients"),
        bullet("Scientific jargon"),
        bullet("Data visualisation as decoration"),
        block("These elements may be relevant when they arise from the subject. Used without context, they create only the appearance of science."),
        block("SciArt begins with knowledge. It asks how a system works, what transformation is taking place, why the innovation matters and how an audience can meaningfully connect with it."),
        bullet("Being 'science-y' adds scientific-looking elements. Using SciArt begins with the scientific principle."),
        bullet("Being 'science-y' uses complexity to signal expertise. Using SciArt makes complexity easier to navigate."),
        bullet("Being 'science-y' treats science as an aesthetic. Using SciArt treats science as knowledge."),
        bullet("Being 'science-y' separates evidence from emotion. Using SciArt connects evidence with human meaning."),
        bullet("Being 'science-y' focuses on appearance. Using SciArt connects narrative, design and experience."),
        block("Why Does SciArt Matter to Brands?", "h3"),
        block("Science and innovation-led organisations often possess deep expertise but struggle to communicate beyond their immediate field."),
        block("A founder may understand the technology but find it difficult to explain its wider relevance. A researcher may communicate the evidence without creating a memorable narrative. A healthcare company may need to establish scientific credibility while remaining empathetic and accessible."),
        block("SciArt helps bridge the gap between specialist knowledge and wider understanding."),
        block("It can help a brand:"),
        bullet("Communicate complexity without diluting it"),
        bullet("Build credibility without becoming inaccessible"),
        bullet("Connect technical capabilities with human outcomes"),
        bullet("Develop a visual language grounded in the innovation"),
        bullet("Move beyond generic category conventions"),
        bullet("Engage customers, investors, partners and the public"),
        bullet("Translate knowledge into stories, systems and experiences"),
        block("How Does SciArt Work in Brand Communication?", "h3"),
        block("At PurpleBlue House, SciArt generally moves through four connected stages."),
        block("1. Decoding the Idea", "h4"),
        block("The process begins with understanding the science, technology, research or system behind the organisation. This may involve founder workshops, stakeholder conversations, technical reading, category research and engagement with subject-matter experts."),
        block("2. Identifying the Meaning", "h4"),
        block("Scientific information alone is not a brand story. We identify the central transformation, tension or possibility within the innovation. What does it change? Who does it affect? Why should the audience care? What should people understand and remember?"),
        block("3. Translating It Creatively", "h4"),
        block("The idea can then be expressed through language, visual identity, illustration, information design, motion, materials, digital interfaces or spatial experiences. The creative form should emerge from the subject rather than being added as decoration."),
        block("4. Building a Connected System", "h4"),
        block("SciArt can inform an entire brand communication system across websites, reports, presentations, campaigns, packaging, publications, exhibitions and experiences. The result is not one scientific-looking visual. It is a coherent way for the innovation to communicate."),
        block("SciArt in Practice at PurpleBlue House", "h3"),
        block("SciArt does not produce the same solution for every brand. Its expression depends on the knowledge, audience and communication challenge."),
        block("Sayre Therapeutics: Medical Innovation with Empathy", "h4"),
        block("For Sayre Therapeutics, PurpleBlue House combined the scientific credibility of advanced rare disease treatments with patient-centred communication. The refreshed identity expressed trust, transformation and the human possibilities created by medical innovation."),
        block("HALE: Giving Healthy Ageing a Distinct Identity", "h4"),
        block("HALE brings biomarker analysis, personalised health insights and community participation together to support healthy ageing. PurpleBlue House developed a cohesive identity for the brand and its key offerings, using fluid, jellyfish-inspired forms to express growth and forward movement."),
        block("Snow Leopard Trust: Turning Conservation into Participation", "h4"),
        block("For Snow Leopard Trust, SciArt translated the connections between wildlife, climate, water systems and mountain communities into accessible storytelling. The #23for23 campaign shifted conservation communication from occasion-led awareness towards public participation and everyday ecosystem action."),
        block("Param Innovation: Making Science Exploratory", "h4"),
        block("For the Param Science Experience Centre, PurpleBlue House transformed educational content into illustrated puzzles, riddles and hands-on challenges. Visitors were encouraged to explore and solve rather than passively read."),
        block("Fermentech Labs: Making an Invisible Process Visible", "h4"),
        block("Fermentech Labs uses biotechnology to transform agricultural and industrial waste into valuable products. PurpleBlue House expressed this process through the narrative “Where Waste Becomes Potential” and an identity connecting agriculture, fermentation and sustainable creation."),
        block("These projects show that SciArt is not a fixed aesthetic. It can become a healthcare identity, a healthy-ageing platform, a conservation campaign, an interactive learning environment or a biotechnology narrative."),
        block("The output changes. The principle remains consistent: understand the knowledge, identify its relevance and find the creative form that illuminates it."),
        block("Which Sectors Can Benefit from SciArt?", "h3"),
        block("SciArt is particularly relevant where specialised knowledge, invisible processes or interconnected systems must be communicated to wider audiences."),
        block("Life Sciences, Health and Wellbeing", "h4"),
        bullet("Biotechnology"),
        bullet("Health and Medical"),
        bullet("Pharmaceutical"),
        bullet("Food and Nutrition"),
        bullet("Ayurveda, Yoga and Wellness"),
        bullet("Cognitive Science"),
        bullet("Sports and Fitness"),
        block("Environment, Agriculture and Earth Systems", "h4"),
        bullet("Environmental Science"),
        bullet("Agri-tech"),
        bullet("Vertical and Urban Farming"),
        bullet("Renewable Energy"),
        bullet("Geology and Earth Sciences"),
        block("Materials, Manufacturing and the Built Environment", "h4"),
        bullet("Architecture and Urban Design"),
        bullet("Chemical Industries"),
        bullet("Nanotechnology"),
        bullet("Advanced Manufacturing"),
        bullet("3D Printing"),
        bullet("Fashion and Textile"),
        block("Technology, Mobility and Strategic Systems", "h4"),
        bullet("Artificial Intelligence"),
        bullet("Information Technology"),
        bullet("Emerging Technology"),
        bullet("Aviation"),
        bullet("EV Transport"),
        bullet("Defence"),
        block("What Can SciArt Look Like for a Brand?", "h3"),
        block("SciArt could take the form of:"),
        bullet("A biotechnology identity derived from a biological process"),
        bullet("A healthcare brand balancing clinical credibility with patient empathy"),
        bullet("A healthy-ageing brand connecting biomarkers, data and community"),
        bullet("A conservation campaign that turns ecological knowledge into participation"),
        bullet("Packaging that explains the science behind food and nutrition"),
        bullet("An immersive experience translating environmental data"),
        bullet("A visual system explaining how renewable energy moves through a network"),
        bullet("A material-led identity for an advanced manufacturing company"),
        bullet("A digital experience revealing systems within architecture or urban design"),
        bullet("A publication making medical or technical information easier to navigate"),
        bullet("A campaign exploring artificial intelligence and human behaviour"),
        block("There is no universal SciArt colour palette, illustration style or visual language. Its expression should be specific to the knowledge, culture and context of each brand."),
        block("PurpleBlue House’s SciArt Philosophy", "h3"),
        block("PurpleBlue House began with the belief that science and art can work together to illuminate ideas."),
        block("As the studio has evolved to partner with breakthrough innovators across science, technology, design and deep imagination, SciArt continues to shape how we approach the work. It encourages us to research before designing, interpret before simplifying and create from the substance of an idea."),
        block("SciArt is our medium, not our limitation. Like salt in a recipe, it may not always be immediately visible, but it changes how the entire idea is understood and experienced."),
        block("Internal Links", "h3"),
        linkBlock("SciArt Saga", "/services/sciart-saga"),
        linkBlock("Brand Boulevard", "/services/brand-boulevard"),
        linkBlock("Storytelling Corner", "/services/storytelling-corner"),
      ],
      pageFaqs: sciArtFaqIds.map(id => ({ _type: 'reference', _ref: id, _key: id }))
    })
    .commit();

  console.log("Done!");
}

run().catch(console.error);
