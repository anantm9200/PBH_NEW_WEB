export const CASE_STUDIES_QUERY = `*[_type == "caseStudy" ] | order(orderRank, coalesce(workPageOrder, order, 999999), _createdAt) {
  _id,
  _createdAt,
  _updatedAt,
  "cmsId": _id,
  id,
  orderRank,
  workPageOrder,
  client,
  template,
  "sector": select(
    sector == "Other" && defined(customSector) && length(customSector) > 0 => customSector,
    sector
  ),
  customSector,
  challenge,
  overview,
  solution,
  route,
  type,
  tags,
  roles,
  results,
  colors,
  order,
  "imageUrl": image.asset->url,
  "preVideoImage": preVideoImage.asset->url,
  "preVideoMedia": {
    "mediaType": preVideoMedia.mediaType,
    "imageUrl": preVideoMedia.image.asset->url,
    "videoUrl": preVideoMedia.video.asset->url,
    "alt": preVideoMedia.alt
  },
  "bannerImage": bannerImage.asset->url,
  "worldMapImage": worldMapImage.asset->url,
  "bannerVideo": bannerVideo.asset->url,
  "bannerImageDimensions": bannerImage.asset->metadata.dimensions,
  challengeHeading,
  solutionHeading,
  deliverablesHeading,
  overviewHeading,
  carouselTitle,
  carouselSubtext,
  reachHeading,
  reachSubtext,
  outcomeHeading,
  outcomeText,
  teamCredits,
  "fullStory": {
    "challenge": fullStory.challenge,
    "strategy": fullStory.strategy,
    "execution": fullStory.execution,
    "stats": fullStory.stats,
    "heroImg": fullStory.heroImg.asset->url,
    "heroVideo": fullStory.heroVideo.asset->url,
    "heroImgDimensions": fullStory.heroImg.asset->metadata.dimensions,
    "images": fullStory.images[].asset->url,
    "media": fullStory.images[] {
      _key,
      alt,
      caption,
      "url": asset->url,
      "originalFilename": asset->originalFilename,
      "mimeType": asset->mimeType,
      "extension": asset->extension,
      "metadata": asset->metadata {
        lqip,
        "dimensions": dimensions {
          width,
          height,
          aspectRatio
        }
      }
    },
    "storyChapters": fullStory.storyChapters[] {
      chapterLabel,
      title,
      description,
      "imageUrl": image.asset->url,
      "videoUrl": video.asset->url,
      "image": {
        "url": image.asset->url,
        "mimeType": image.asset->mimeType,
        "extension": image.asset->extension
      },
      "video": {
        "url": video.asset->url
      }
    }
  },
  "videoSection": videoSection {
    orientation,
    videoTitle,
    videoSubtitle,
    videoUrl,
    "thumbnailUrl": thumbnail.asset->url,
    "videoFileUrl": videoFile.asset->url,
    "videos": videos[] {
      videoTitle,
      videoSubtitle,
      "thumbnailUrl": thumbnail.asset->url,
      "videoUrl": videoUrl,
      "videoFileUrl": videoFile.asset->url
    }
  },
  "videoHero": videoHero {
    enabled,
    backgroundColor,
    backgroundText,
    videoTitle,
    videoSubtitle,
    embedUrl,
    "thumbnailUrl": thumbnail.asset->url,
    "uploadedVideoUrl": uploadedVideo.asset->url,
    "videos": videos[] {
      videoTitle,
      videoSubtitle,
      embedUrl,
      "thumbnailUrl": thumbnail.asset->url,
      "uploadedVideoUrl": uploadedVideo.asset->url
    }
  },
  heroTypography,
  seoTitle,
  metaDescription,
  focusKeyword,
  "firefoxSections": firefoxSections[] {
    _key,
    sectionType,
    title,
    body,
    layoutVariant,
    "images": images[] {
      _key,
      alt,
      caption,
      "url": asset->url,
      "metadata": asset->metadata {
        lqip,
        "dimensions": dimensions { width, height, aspectRatio }
      }
    }
  },
  "firefoxAssets": {
    "imgStrategy": firefoxAssets.imgStrategy.asset->url,
    "imgInsight": firefoxAssets.imgInsight.asset->url,
    "imgTheme": firefoxAssets.imgTheme.asset->url,
    "imgStargazerSketch": firefoxAssets.imgStargazerSketch.asset->url,
    "sketchesGrid": firefoxAssets.sketchesGrid[].asset->url,
    "dreamerImages": firefoxAssets.dreamerImages[].asset->url,
    "stargazerImages": firefoxAssets.stargazerImages[].asset->url,
    "stellarImages": firefoxAssets.stellarImages[].asset->url,
    "ecosystemImages": firefoxAssets.ecosystemImages[].asset->url
  },
  "pageFaqs": pageFaqs[]->{ id, question, answer, category }
}`;

export const GET_JOURNAL_ARTICLES = `*[_type == "journalArticle" ] | order(date desc) {
  _updatedAt,
  id,
  tag,
  title,
  time,
  type,
  excerpt,
  body,
  author,
  date,
  seoTitle,
  metaDescription,
  focusKeyword,
  secondaryKeywords,
  "slug": slug.current,
  "heroMedia": heroMedia {
    mediaType,
    alt,
    "imageUrl": image.asset->url,
    "videoUrl": video.asset->url,
    "imageMimeType": image.asset->mimeType,
    "videoMimeType": video.asset->mimeType
  },
  "bodyImages": bodyImages[] {
    alt,
    caption,
    "imageUrl": image.asset->url
  },
  "ctaBlock": ctaBlock { text, buttonLabel },
  "pageFaqs": pageFaqs[]->{id, question, answer, category}
}`;

export const GET_PROBLEM_DATA = `*[_type == "problemData" ] | order(order asc) { title, type, iconName }`;

export const GET_QUIZ_QUESTIONS = `*[_type == "quizQuestion" ] { id, title, options, multiSelect }`;

export const GET_ROUTES_INFO = `*[_type == "routeInfo" ] { id, title, desc, iconName, type, bestFor, lineItems }`;

export const GET_DELIVERABLES = `*[_type == "deliverable" ] { id, lineItem, name, interdependence }`;

export const GET_SITE_SETTINGS = `*[_type == "siteSettings" ][0] { 
  homeHeroTitle, homeHeroSubtitle, servicesHeader, servicesSubtext, footerCTA, marqueeText,
  "journalPage": journalPage {
    header, subtext, "featuredArticles": featuredArticles[]->{id}, tabs, emptyState,
    newsletter { title, subtext, placeholder, buttonText },
    articlePage { backToLabel, byLabel, moreFromLabel }
  },
  contactEmail, contactPhone, contactAddress, localAddress, registeredAddress,
  homeExploreButton, servicesExploreButton, assessmentButton, allProjectsButton, homeSection3Subtitle, homePage, backToHomeLabel,
  workPageHeader, workPageSubtext, methodPageHeader, methodPageSubtext, teamPageHeader, teamPageSubtext,
  coreValuesHeader, ourJourneyHeader, frameworkHeader, timelineHeader, readFullCaseStudyLabel,
  aboutPage,
  "storyPage": storyPage {
    ...,
    "nameSectionMedia": nameSectionMedia[] {
      mediaType,
      alt,
      dimensions,
      "imageUrl": image.asset->url,
      "videoUrl": video.asset->url,
      "imageMimeType": image.asset->mimeType,
      "videoMimeType": video.asset->mimeType
    },
    "ecosystemHighlights": ecosystemHighlights[] {
      ...,
      "imageUrl": image.asset->url,
      "image": image.asset->url,
      "metadata": image.asset->metadata
    }
  },
  teamPage, methodPage, serviceFaqs, footerTagline, footerCopyright,
  uiCopy[] { key, label, source, value, location },
  csBackToWork, csSeeMoreWork, csAllProjects, csScrollStory, csTheApproach,
  defaultStoryChapters, csCarouselFallbackTitle, csCarouselFallbackSubtitle, csOurRole, csTheProcess, csResults,
  csAboutTheBrand, csTheProblem, csCreativeSolution, csEcosystemHighlights,
  assessmentPage, forms, navigation,
  "clientLogos": clientLogos[] {
    name,
    "src": image.asset->url,
    invert,
    centerCrop
  }
}`;

export const GET_TEAM_MEMBERS = `*[_type == "teamMember" ] | order(orderRank asc) { _id, id, name, role, category, bio, fullBio, quote, linkedin, "image": image.asset->url }`;
export const GET_CORE_VALUES = `*[_type == "coreValue" ] | order(order asc) { id, title, description }`;

export const GET_TIMELINE = `*[_type == "timelineEvent" ] | order(order asc) { id, year, title, description }`;

export const GET_FRAMEWORK = `*[_type == "frameworkStep" ] | order(order asc) { id, stepNumber, title, description, outputs }`;
export const GET_FAQS = `*[_type == "faq" && defined(answer)] | order(order asc) { id, question, answer, category }`;
export const GET_SCOPE_BUILDER_CONTENT = `*[_type == "brandScopeBuilder" ][0] {
  openingScreen,
  deliverablesScreen,
  dependencyModals,
  contextScreen,
  leadFormValidation,
  scopeSnapshotScreen,
  liveBlueprintSidebar,
  phaseProgressLabels
}`;
