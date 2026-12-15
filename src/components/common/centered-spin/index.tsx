'use client';

import { Flex, Spin } from 'antd';
import styles from './centered-spin.module.css';

export default function CenteredSpin() {
  return (
    <Flex align='center' justify='center' className={styles.root}>
      <Spin size='large' />
    </Flex>
  );
}
