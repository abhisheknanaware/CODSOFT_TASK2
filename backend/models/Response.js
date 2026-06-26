import mongoose from 'mongoose';

const responseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    answers: {
      type: [Number], // Index of selected answers matching the quiz questions
      required: true,
    },
    score: {
      type: Number,
      required: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: { createdAt: 'completedAt', updatedAt: false }, // Use completedAt for creation timestamp
  }
);

const Response = mongoose.model('Response', responseSchema);
export default Response;
