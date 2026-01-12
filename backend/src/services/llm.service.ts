import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config';
import { DigestPromptData, DigestSummary } from '../../../shared/types';

export class LLMService {
    private genAI: GoogleGenerativeAI;
    private model: any;

    constructor() {
        this.genAI = new GoogleGenerativeAI(config.gemini.apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
    }

    /**
     * Generate a daily digest summary from commits, PRs, and issues
     */
    async generateDailyDigest(data: DigestPromptData): Promise<DigestSummary> {

        const prompt = this.buildDigestPrompt(data);

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response;
            const text = response.text();

            // Clean up code blocks if Gemini returns them
            const cleanJson = text.replace(/```json\n?|\n?```/g, '').trim();

            const parsed = JSON.parse(cleanJson) as DigestSummary;
            return parsed;
        } catch (error: any) {
            console.error('Error generating digest:', error);
            throw error;
        }
    }

    /**
     * Explain a specific commit in beginner-friendly terms
     */
    async explainCommit(
        commitMessage: string,
        diff: string,
        filesChanged: string[]
    ): Promise<string> {

        const prompt = `
Explain this commit like I'm a junior developer:

Commit Message: ${commitMessage}

Files Changed: ${filesChanged.join(', ')}

Diff (first 2000 chars):
${diff.substring(0, 2000)}

Provide a clear, beginner-friendly explanation of:
1. What was changed
2. Why it might have been changed
3. What impact it has on the codebase
`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response;
            return response.text();
        } catch (error: any) {
            console.error('Error explaining commit:', error);
            throw error;
        }
    }

    /**
     * Generate release notes from a collection of commits
     */
    async generateReleaseNotes(
        commits: Array<{ message: string; author: string }>,
        version: string
    ): Promise<string> {

        const commitList = commits
            .map((c) => `- ${c.message} (by ${c.author})`)
            .join('\n');

        const prompt = `
Generate professional release notes for version ${version}.

Commits:
${commitList}

Categorize changes into:
- ✨ Features
- 🐛 Bug Fixes
- 🔧 Improvements
- 📚 Documentation
- ⚠️ Breaking Changes

Format as markdown.
`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response;
            return response.text();
        } catch (error: any) {
            console.error('Error generating release notes:', error);
            throw error;
        }
    }

    /**
     * Build the prompt for daily digest generation
     */
    private buildDigestPrompt(data: DigestPromptData): string {
        const { commits, pullRequests, issues } = data;

        const commitSummary = commits
            .map(
                (c) =>
                    `- "${c.message}" by ${c.author} (${c.filesChanged} files, +${c.additions}/-${c.deletions})`
            )
            .join('\n');

        const prSummary = pullRequests
            .map((pr) => `- ${pr.state}: "${pr.title}"`)
            .join('\n');

        const issueSummary = issues
            .map((issue) => `- ${issue.state}: "${issue.title}"`)
            .join('\n');

        return `
Generate a daily development digest based on the following activity:

## Commits (${commits.length})
${commitSummary || 'No commits'}

## Pull Requests (${pullRequests.length})
${prSummary || 'No pull requests'}

## Issues (${issues.length})
${issueSummary || 'No issues'}

Respond with a JSON object containing:
{
  "summary": "A 2-3 sentence overview of the day's work",
  "highlights": ["3-5 key highlights as bullet points"],
  "keyChanges": ["Notable technical changes or decisions"]
}
`;
    }
    /**
     * Explain the repository for a new joiner
     */
    async explainRepository(
        name: string,
        readme: string,
        fileTree: string
    ): Promise<string> {
        const prompt = `
You are a Senior Tech Lead onboarding a new developer to the "${name}" repository.
Explain this project like they are new to the team.

## Context
**File Structure:**
${fileTree}

**README Content:**
${readme.substring(0, 5000)}

## Instructions
Provide a clear, welcoming, and structured onboarding summary covering:
1. **Purpose**: What does this project do?
2. **Tech Stack**: What are the key technologies (inferred from files/readme)?
3. **Architecture**: How is it organized? (Based on file tree)
4. **Key Features**: What are the main capabilities?
5. **Getting Started**: Quick tips for the first few days.

Tone: Professional, encouraging, and clear.
Format: Markdown.
`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response;
            return response.text();
        } catch (error: any) {
            console.error('Error explaining repository:', error);
            throw error;
        }
    }
}
