import { processFeatures } from '../featureEngineering/processor';
import { evaluateModel } from '../valuationModel/model';

export const runValuationEngine = (propertyData: any) => {
  const features = processFeatures(propertyData);
  const result = evaluateModel(features);
  return result;
};
