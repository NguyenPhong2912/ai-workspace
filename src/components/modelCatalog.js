// Ô chọn mô hình LLM dùng chung cho AI Chat/Work (ChatHeader) và Trợ lý AI của Trao đổi trực tuyến (comm/AiModelPicker):
// khóa "<runtime>::<tên>", nhãn hiển thị, nhóm theo Máy chủ AI.

export const modelKey = (runtime, name) => `${runtime}::${name}`;

export const parseModelKey = (key) => {
  const [runtime, ...name] = String(key || '').split('::');
  return { runtime, name: name.join('::') };
};

export const modelLabel = (model) => {
  const known = window.TARA_CONFIG?.MODEL_LIST?.[model.name];
  const cloud = model.location === 'onclouds' ? '☁ On-Clouds' : null;
  const info = [model.parameter_size, cloud, model.loaded ? '● sẵn sàng' : null].filter(Boolean).join(' · ');
  return known ? `${known}${cloud ? ` · ${cloud}` : ''}${model.loaded ? ' · ● sẵn sàng' : ''}` : `${model.name}${info ? ` (${info})` : ''}`;
};

export const groupModels = (models) => models.reduce((groups, model) => {
  const group = groups.find(g => g.runtime === model.runtime);
  if (group) group.models.push(model);
  else groups.push({ runtime: model.runtime, name: model.runtime_name, models: [model] });
  return groups;
}, []);
