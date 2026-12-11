import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
    maxlength: 30,
  },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

userSchema.set('toJSON', {
  transform: (_, user) => ({
    id: user._id.toString(),
    username: user.username,
    createdAt: user.createdAt,
  }),
});

export default mongoose.model('User', userSchema);
