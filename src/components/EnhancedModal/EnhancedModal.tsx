import {
    ConfigProvider,
    Modal,
    theme,
} from 'antd';
import castArray from 'lodash/castArray';
import {useContext} from 'react';

import {Props} from './types';

const EnhancedModal = ({children, ...modalProps}: Props) => {
    const {theme: appTheme} = useContext(ConfigProvider.ConfigContext);

    const algorithm = castArray(appTheme?.algorithm ?? []).filter(item => item !== theme.compactAlgorithm);

    return (
        <ConfigProvider theme={{algorithm}}>
            <Modal {...modalProps}>
                {children}
            </Modal>
        </ConfigProvider>
    );
};

export default EnhancedModal;
