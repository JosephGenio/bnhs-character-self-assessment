const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const createSetSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
});

const updateSetSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
});

const createQuestionSchema = z.object({
  question_text: z.string().min(1),
  question_type: z.enum(['radio', 'checkbox']),
  position: z.number().int().optional(),
  is_required: z.boolean().optional(),
});

const updateQuestionSchema = z.object({
  question_text: z.string().min(1).optional(),
  question_type: z.enum(['radio', 'checkbox']).optional(),
  position: z.number().int().optional(),
  is_required: z.boolean().optional(),
});

const createChoiceSchema = z.object({
  choice_text: z.string().min(1),
  position: z.number().int().optional(),
});

const updateChoiceSchema = z.object({
  choice_text: z.string().min(1).optional(),
  position: z.number().int().optional(),
});

const submissionSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  contact_number: z.string().max(30).optional().nullable(),
  answers: z.array(
    z.object({
      question_id: z.number().int(),
      choice_ids: z.array(z.number().int()).min(1),
    })
  ),
});

module.exports = {
  loginSchema,
  createSetSchema,
  updateSetSchema,
  createQuestionSchema,
  updateQuestionSchema,
  createChoiceSchema,
  updateChoiceSchema,
  submissionSchema,
};
