const project = {
    challenge: "While Snow Leopard Trust had strong...",
    fullStory: {
      challenge: "While Snow Leopard Trust had strong...",
      execution: "We repositioned how..."
    },
    overview: "Snow Leopard Trust is a global..."
};

const asOptionalText = (value) => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const content = {
  aboutLabel: asOptionalText(project.overviewHeading) || "Overview",
  about: asOptionalText(project.overview),
  problemLabel: asOptionalText(project.challengeHeading) || "The Challenge",
  problem: asOptionalText(project.fullStory?.challenge) || asOptionalText(project.challenge),
  solution1Label: asOptionalText(project.strategyHeading) || "Strategy",
  solution1: asOptionalText(project.fullStory?.strategy) || asOptionalText(project.solution),
  solution2Label: asOptionalText(project.executionHeading) || "Execution",
  solution2: asOptionalText(project.fullStory?.execution)
};

const textBlocks = [
  { label: content?.aboutLabel || "Overview", text: content?.about || content?.overview },
  { label: content?.problemLabel || "The Challenge", text: content?.problem || content?.challenge },
  { label: content?.solution1Label || "Strategy", text: content?.solution1 || content?.solution },
  { label: content?.solution2Label || "Execution", text: content?.solution2 || content?.impact }
].filter(b => b.text && b.text.length > 10);

console.log(textBlocks);
