import Transaction from '../models/Transaction.js';
import { buildIdFilter } from '../utils/filterHelper.js';

// @desc    Get all transactions
// @route   GET /api/transactions
export const getTransactions = async (req, res, next) => {
  try {
    const { type, category } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (category) filter.category = category;

    const transactions = await Transaction.find(filter).sort({ createdAt: -1, id: -1 });
    res.json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new transaction
// @route   POST /api/transactions
export const createTransaction = async (req, res, next) => {
  try {
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Transaction amount must be a positive number.',
      });
    }

    const lastTx = await Transaction.findOne().sort({ id: -1 });
    const nextId = (lastTx?.id || 0) + 1;

    const newTx = await Transaction.create({
      ...req.body,
      id: req.body.id || nextId,
      amount,
      status: req.body.status || 'Completed',
      date: req.body.date || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    });

    res.status(201).json({ success: true, data: newTx });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
export const deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const deleted = await Transaction.findOneAndDelete(filter);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.json({ success: true, message: 'Transaction deleted successfully', data: deleted });
  } catch (error) {
    next(error);
  }
};
