import { InputState } from './types';

export const liveInputState: InputState = {
  accelerate: false,
  brake: false,
  left: false,
  right: false,
  nitro: false,
  ulti: false,
};

export function resetInputState(): void {
  liveInputState.accelerate = false;
  liveInputState.brake = false;
  liveInputState.left = false;
  liveInputState.right = false;
  liveInputState.nitro = false;
  liveInputState.ulti = false;
}
