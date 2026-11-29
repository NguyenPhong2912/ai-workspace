// Các <option> của ô chọn mô hình LLM (gộp <optgroup> theo Máy chủ AI khi có nhiều máy)
import { groupModels, modelKey, modelLabel } from './modelCatalog';

export default function ModelOptions({ models }) {
  const groups = groupModels(models);
  const option = (model) => <option key={modelKey(model.runtime, model.name)} value={modelKey(model.runtime, model.name)}>{modelLabel(model)}</option>;
  if (groups.length === 1) return groups[0].models.map(option);
  return groups.map(group => <optgroup key={group.runtime} label={group.name}>{group.models.map(option)}</optgroup>);
}
