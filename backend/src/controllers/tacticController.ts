// backend/src/controllers/tacticController.ts
import { Request, Response } from 'express';
import { Tactic } from '../models/Tactic';
import { NLPService } from '../services/nlpService';

export class TacticController {
  private nlpService = new NLPService();

  async createTactic(req: Request, res: Response) {
    try {
      const { name, formation, players, instructions, naturalLanguageInput } = req.body;
      
      let enhancedInstructions = instructions;
      if (naturalLanguageInput) {
        const aiAnalysis = await this.nlpService.parseInstructions(naturalLanguageInput);
        enhancedInstructions = {
          ...instructions,
          pressing_intensity: aiAnalysis.pressing_intensity || instructions.pressing_intensity,
          defensive_line: aiAnalysis.defensive_line || instructions.defensive_line,
          tempo: aiAnalysis.tempo || instructions.tempo,
          width: aiAnalysis.width || instructions.width,
          creative_freedom: aiAnalysis.creative_freedom || instructions.creative_freedom,
          passing_directness: aiAnalysis.passing_directness || instructions.passing_directness,
          team_mentality: aiAnalysis.team_mentality || instructions.team_mentality
        };
      }

      const tactic = new Tactic({
        name,
        formation,
        players,
        instructions: enhancedInstructions,
        natural_language_input: naturalLanguageInput,
        user_id: (req as any).user?.id,
        tags: req.body.tags || []
      });

      await tactic.save();
      res.status(201).json(tactic);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getTactics(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.id;
      const tactics = await Tactic.find({ user_id: userId })
        .sort({ updated_at: -1 });
      res.json(tactics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getTactic(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tactic = await Tactic.findById(id);
      
      if (!tactic) {
        return res.status(404).json({ error: 'Tactic not found' });
      }

      res.json(tactic);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateTactic(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updates = { ...req.body, updated_at: new Date() };
      
      if (updates.naturalLanguageInput) {
        const aiAnalysis = await this.nlpService.parseInstructions(updates.naturalLanguageInput);
        updates.instructions = { 
          ...updates.instructions, 
          ...aiAnalysis 
        };
      }

      const tactic = await Tactic.findByIdAndUpdate(id, updates, { new: true });
      res.json(tactic);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteTactic(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await Tactic.findByIdAndDelete(id);
      res.json({ message: 'Tactic deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async analyzeNaturalLanguage(req: Request, res: Response) {
    try {
      const { text } = req.body;
      const analysis = await this.nlpService.parseInstructions(text);
      res.json(analysis);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getSuggestions(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tactic = await Tactic.findById(id);
      
      if (!tactic) {
        return res.status(404).json({ error: 'Tactic not found' });
      }

      const suggestions = await this.nlpService.generateTacticalSuggestions(tactic);
      res.json({ suggestions });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}