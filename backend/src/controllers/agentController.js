const { Agent, Property, Booking } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');
const { Op } = require('sequelize');

exports.getAgents = asyncHandler(async (req, res) => {
  const { status, district, search, page=1, limit=12 } = req.query;
  const where = {};
  if (status) where.status = status;
  if (district) where.district = district;
  if (search) where[Op.or] = [
    { name: { [Op.iLike]: `%${search}%` } },
    { areaAssigned: { [Op.iLike]: `%${search}%` } }
  ];

  const { count, rows } = await Agent.findAndCountAll({
    where, order:[['rating','DESC']],
    limit: parseInt(limit), offset: (parseInt(page)-1)*parseInt(limit)
  });
  res.json({ success:true, data:rows, pagination:{ total:count, page:parseInt(page), pages:Math.ceil(count/limit) } });
});

exports.getAgent = asyncHandler(async (req, res) => {
  const agent = await Agent.findByPk(req.params.id, {
    include: [{ model: Property, as:'properties', attributes:['id','title','status','district'] }]
  });
  if (!agent) return res.status(404).json({ success:false, message:'Agent not found' });
  res.json({ success:true, data:agent });
});

exports.createAgent = asyncHandler(async (req, res) => {
  const agent = await Agent.create(req.body);
  res.status(201).json({ success:true, message:'Agent created', data:agent });
});

exports.updateAgent = asyncHandler(async (req, res) => {
  const agent = await Agent.findByPk(req.params.id);
  if (!agent) return res.status(404).json({ success:false, message:'Agent not found' });
  await agent.update(req.body);
  res.json({ success:true, message:'Agent updated', data:agent });
});

exports.deleteAgent = asyncHandler(async (req, res) => {
  const agent = await Agent.findByPk(req.params.id);
  if (!agent) return res.status(404).json({ success:false, message:'Agent not found' });
  await agent.destroy();
  res.json({ success:true, message:'Agent deleted' });
});

exports.assignAgent = asyncHandler(async (req, res) => {
  const { propertyId } = req.body;
  const [agent, property] = await Promise.all([
    Agent.findByPk(req.params.id),
    Property.findByPk(propertyId)
  ]);
  if (!agent || !property) return res.status(404).json({ success:false, message:'Agent or property not found' });
  await property.update({ agentId: agent.id });
  await agent.increment('totalAssigned');
  res.json({ success:true, message:'Agent assigned to property', data:{ agent, property } });
});
