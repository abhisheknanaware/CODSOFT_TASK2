import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
  },
  options: {
    type: [String],
    required: [true, 'Options are required'],
    validate: {
      validator: function (val) {
        return val.length >= 2 && val.length <= 6;
      },
      message: 'A question must have between 2 and 6 options.',
    },
  },
    correctAnswer: {
    type: Number,
    required: [true, 'Correct answer index is required'],
    min: [0, 'Correct answer index cannot be less than 0'],
    validate: {
      validator: function (val) {
        // Ensure index matches options array length
        return !this.options || val < this.options.length;
      },
      message: 'Correct answer index is out of bounds of the options provided.',
    },
  },
});

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      minlength: [3, 'Quiz title must be at least 3 characters long'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    timer: {
      type: Number, // duration in minutes
      default: null, // null means no timer
    },
    questions: {
      type: [questionSchema],
      required: [true, 'Quiz questions are required'],
      validate: {
        validator: function (val) {
          return val.length > 0;
        },
        message: 'A quiz must have at least one question.',
      },
    },
  },
  {
    timestamps: true,
  }
);

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
