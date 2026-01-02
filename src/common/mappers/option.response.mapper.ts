import { BasicOptionResponse } from '../responses/option.response';
import { Option } from '../value-objects/option.vo';

export class OptionResponseMapper {
  static toBaseOptionResponse<T>(option: Option<T>): BasicOptionResponse<T> {
    return {
      id: option.id.value,
      value: option.value,
      label: option.label,
    };
  }
}
