const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2023-08-01',
  useCdn: false,
  token: 'skTtBwcmB7sXFQsoY2tEp07jWUctCSJ9M563EYsMPODHNNSNbWBKJj8Q4amxT6RPD0BV5k4NgXo3ViVFp'
});

const articlesData = [
  {
    slug: 'brand-strategy-workshop',
    faqs: [
      { q: "What is a brand strategy workshop?", a: "A brand strategy workshop is a structured discovery session involving founders, leaders and key stakeholders. It helps clarify the organisation’s ambition, audiences, differentiators, current perception and future direction before positioning, messaging or design begins." },
      { q: "Who should participate in a branding workshop?", a: "Participants should include decision-makers and people with meaningful knowledge of the organisation, its audiences, products and future plans. Depending on the project, this may include founders, business leaders, marketing teams, product teams, researchers or selected external stakeholders." },
      { q: "How long does a brand strategy workshop take?", a: "The duration depends on the organisation, number of participants and complexity of the project. A focused workshop may take a few hours, while a larger institutional, scientific or multi-brand exercise may require multiple sessions and supporting interviews." },
      { q: "Is a brand workshop only required for a complete rebrand?", a: "No. A brand workshop can support a new brand, repositioning exercise, product launch, naming project, communication strategy or identity refresh. It may also help determine whether a complete rebrand is necessary." },
      { q: "Does the workshop produce the final brand strategy?", a: "The workshop produces important insights, perspectives and strategic material. The final strategy is developed afterwards through analysis, synthesis, research and evaluation by the brand strategy team." },
      { q: "Can a brand workshop be used for personal branding?", a: "Yes. PurpleBlue House conducts workshops for founders, experts and leaders to map their personal brand and thought leadership. The process can define their core themes, audiences, point of view, content pillars, public voice and relationship with the organisation they represent." },
      { q: "Can a brand workshop resolve disagreement among stakeholders?", a: "A workshop can surface different viewpoints and create a structured basis for decision-making. It does not force artificial consensus, but it helps distinguish personal preferences from strategic priorities." },
      { q: "How is a SciArt-led brand workshop different?", a: "A SciArt-led workshop also investigates the science, system or research behind the organisation. It examines how complex knowledge can be translated through narrative, design and experience without becoming inaccurate, inaccessible or merely “science-y”." }
    ]
  },
  {
    slug: 'sciart-for-brands',
    faqs: [
      { q: "What does SciArt mean?", a: "SciArt refers to practices that bring scientific knowledge and artistic expression together. In brand communication, it involves interpreting science, research, technology or complex systems through narrative, visual design, information systems and experiences." },
      { q: "Is SciArt only relevant to scientific organisations?", a: "No. SciArt can be relevant to any organisation working with technology, research, health, sustainability, materials, systems or innovation. Its value lies in making specialised knowledge understandable and meaningful." },
      { q: "Is SciArt a visual style?", a: "SciArt is not a fixed visual style. It does not require molecule graphics, laboratory imagery or futuristic effects. The visual expression should emerge from the science, process or system behind the organisation." },
      { q: "How can SciArt help a deep-tech company?", a: "SciArt can help a deep-tech company explain an unfamiliar technology, communicate its relevance to non-technical audiences and create a distinctive brand language grounded in the innovation itself." },
      { q: "Does SciArt simplify scientific information?", a: "SciArt makes scientific information accessible without making it inaccurate. The objective is to organise complexity, clarify the central idea and create appropriate entry points for different audiences." },
      { q: "Which brand touchpoints can use SciArt?", a: "SciArt can inform brand identity, websites, reports, presentations, packaging, campaigns, publications, exhibitions, spatial design, motion graphics and immersive experiences." },
      { q: "How does PurpleBlue House use SciArt?", a: "PurpleBlue House begins by understanding the subject through research, workshops and expert conversations. The studio then translates the central idea into a connected system of strategy, narrative, design and experience." }
    ]
  },
  {
    slug: 'brand-communication-studio',
    faqs: [
      { q: "What is a brand communication studio?", a: "A brand communication studio combines strategy, storytelling and design to shape how an organisation is understood. Its work can include positioning, brand identity, communication systems, websites, campaigns, reports, presentations and experiences." },
      { q: "What is the difference between a branding studio and an agency?", a: "A branding studio is generally more closely involved in defining the brand problem and strategic direction. An agency may focus more heavily on executing campaigns, content or communication requirements against an existing brief." },
      { q: "Is a creative studio suitable for an early-stage startup?", a: "Yes. A studio can help an early-stage startup clarify its positioning, audience, value proposition and narrative before investing in identity, website development or marketing execution." },
      { q: "Does PurpleBlue House only work with science-led companies?", a: "No. PurpleBlue House works with breakthrough innovators across science, technology, healthcare, finance, culture, design and other innovation-led sectors. SciArt remains a way of thinking rather than a restriction on the industries we serve." },
      { q: "When should a company engage a brand strategy studio?", a: "A company should consider engaging a studio when its idea is difficult to communicate, its brand no longer reflects its evolution or its identity and communication lack a common strategic foundation." }
    ]
  }
];

async function updateFaqs() {
  for (const articleData of articlesData) {
    console.log(`Processing article: ${articleData.slug}`);
    
    // Find the article
    const article = await client.fetch(`*[_type == "journalArticle" && slug.current == $slug][0]`, { slug: articleData.slug });
    
    if (!article) {
      console.log(`Article not found: ${articleData.slug}`);
      continue;
    }
    
    const faqRefs = [];
    
    for (const faqData of articleData.faqs) {
      // Find if FAQ already exists
      const existingFaq = await client.fetch(`*[_type == "faq" && question == $question][0]`, { question: faqData.q });
      
      let faqId;
      if (existingFaq) {
        console.log(`Updating existing FAQ: ${faqData.q}`);
        await client
          .patch(existingFaq._id)
          .set({ answer: faqData.a })
          .commit();
        faqId = existingFaq._id;
      } else {
        console.log(`Creating new FAQ: ${faqData.q}`);
        const newFaq = await client.create({
          _type: 'faq',
          question: faqData.q,
          answer: faqData.a,
          category: 'Journal'
        });
        faqId = newFaq._id;
      }
      
      faqRefs.push({
        _type: 'reference',
        _ref: faqId,
        _key: faqId
      });
    }
    
    // Update the article to link the FAQs
    console.log(`Updating article ${articleData.slug} with ${faqRefs.length} FAQs`);
    await client
      .patch(article._id)
      .set({ pageFaqs: faqRefs })
      .commit();
      
    console.log(`Successfully updated ${articleData.slug}\n`);
  }
}

updateFaqs().catch(console.error);
