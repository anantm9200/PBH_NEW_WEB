import os

files = [
    "GenericStorytellingExperience.jsx",
    "ParamInnovationExperience.jsx",
    "SnowLeopardExperience.jsx",
    "AriseVenturesExperience.jsx",
    "LegacyExperience.jsx",
    "FirefoxExperience.jsx",
    "BackToRootsExperience.jsx"
]

for filename in files:
    filepath = os.path.join("src/components/case-studies", filename)
    with open(filepath, 'r') as f:
        content = f.read()
    
    # We want to find:
    # 1. <DynamicBgSetter ... />
    # 2. <CaseStudyTeamCredits ... />
    # 3. <CaseStudyPortfolioReturn ... />
    
    # And replace with:
    # 1. <CaseStudyPortfolioReturn ... />
    # 2. <DynamicBgSetter ... />
    # 3. <CaseStudyTeamCredits ... />

    import re
    
    # Extract the exact lines
    dynamic_bg_match = re.search(r'(<DynamicBgSetter[^>]+/>\n)', content)
    team_credits_match = re.search(r'(<CaseStudyTeamCredits[^>]+/>\n)', content)
    portfolio_return_match = re.search(r'(<CaseStudyPortfolioReturn[^>]+/>\n?)', content)
    
    if dynamic_bg_match and team_credits_match and portfolio_return_match:
        # Reconstruct the original order
        d_line = dynamic_bg_match.group(1)
        t_line = team_credits_match.group(1)
        p_line = portfolio_return_match.group(1)
        
        # Create a combined regex to find the block of these three lines in any order
        # Since we know they are adjacent at the bottom, we can just find them
        # Wait, they might have spaces.
        
        # Let's just find the section containing all three
        start_idx = min(dynamic_bg_match.start(), team_credits_match.start(), portfolio_return_match.start())
        end_idx = max(dynamic_bg_match.end(), team_credits_match.end(), portfolio_return_match.end())
        
        old_block = content[start_idx:end_idx]
        new_block = p_line + d_line + t_line
        
        new_content = content[:start_idx] + new_block + content[end_idx:]
        
        with open(filepath, 'w') as f:
            f.write(new_content)
        print(f"Reverted {filename}")
    else:
        print(f"Failed to find all components in {filename}")
