import { type ComponentProps, useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import MemberPickerField from '@/components/common/member-picker-field';
import { memberPickerFieldScenarios } from '../scenarios/memberPickerField.scenarios';

function InteractiveMemberPickerField(args: ComponentProps<typeof MemberPickerField>) {
  const [value, setValue] = useState(args.value);

  useEffect(() => {
    setValue(args.value);
  }, [args.value]);

  return (
    <div style={{ width: 360 }}>
      <MemberPickerField
        {...args}
        value={value}
        onChange={setValue}
      />
    </div>
  );
}

const meta = {
  title: 'Common/MemberPickerField',
  component: MemberPickerField,
  parameters: {
    layout: 'centered',
  },
  render: (args) => <InteractiveMemberPickerField {...args} />,
} satisfies Meta<typeof MemberPickerField>;

export default meta;

type Story = StoryObj<typeof MemberPickerField>;

export const HappyPath: Story = {
  args: memberPickerFieldScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: memberPickerFieldScenarios.emptyResult,
};

export const Error: Story = {
  args: memberPickerFieldScenarios.error,
};

export const SlowNetwork: Story = {
  args: memberPickerFieldScenarios.slowNetwork,
};
