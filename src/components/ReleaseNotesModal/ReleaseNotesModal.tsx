import {
    Alert,
    Skeleton,
    Typography,
} from 'antd';
import Markdown from 'markdown-to-jsx/react';
import {useTranslation} from 'react-i18next';
import {useSelector} from 'react-redux';

import {commonActions} from '__actions';
import EnhancedButton from '__components/EnhancedButton';
import EnhancedModal from '__components/EnhancedModal';
import {releaseNotesModalSelector} from '__selectors/releaseNotesModalSelectors';
import {
    parsedReleaseNotesSelector,
    releaseNotesIsFailedSelector,
    releaseNotesIsPendingSelector,
    releaseNotesIsSuccessSelector,
} from '__selectors/releaseNotesSelectors';
import {updateService} from '__services/updateService';
import {ReleaseNotesModeEnum} from '__types/update/ReleaseNotesModeEnum';

import {MARKDOWN_OPTIONS} from './consts';
import {filterReleaseNotes} from './utils/filterReleaseNotes';
import {getNotesForLanguage} from './utils/getNotesForLanguage';

import style from './style.module.scss';

const ReleaseNotesModal = () => {
    const {mode, url} = useSelector(releaseNotesModalSelector);
    const isPending = useSelector(releaseNotesIsPendingSelector);
    const isSuccess = useSelector(releaseNotesIsSuccessSelector);
    const isFailed = useSelector(releaseNotesIsFailedSelector);
    const parsedReleases = useSelector(parsedReleaseNotesSelector);

    const {t, i18n} = useTranslation();

    const releases = filterReleaseNotes(parsedReleases, mode, process.env.APP_VERSION);

    const title = mode === ReleaseNotesModeEnum.Current
        ? t('releaseNotes.titleCurrent', {version: process.env.APP_VERSION})
        : t('releaseNotes.titleNewer');

    const onClose = () => commonActions.releaseNotesModal.reset();

    const onOpenGitHub = () => {
        url && updateService.openReleasePage(url);
    };

    return (
        <EnhancedModal
            className={style.modal}
            classNames={{body: style.body}}
            title={title}
            footer={[
                <EnhancedButton
                    key="github"
                    buttonProps={{onClick: onOpenGitHub}}
                    withSpinner={false}
                >
                    {t('releaseNotes.openOnGitHub')}
                </EnhancedButton>,
                <EnhancedButton
                    key="close"
                    buttonProps={{
                        type: 'primary',
                        onClick: onClose,
                    }}
                    withSpinner={false}
                >
                    {t('releaseNotes.close')}
                </EnhancedButton>,
            ]}
            onCancel={onClose}
            open
            centered
        >
            <Skeleton
                loading={isPending}
                active
            >
                {isFailed && (
                    <Alert
                        type="error"
                        title={t('releaseNotes.failed')}
                        showIcon
                    />
                )}

                {isSuccess && releases.length === 0 && (
                    <Typography.Text type="secondary">
                        {t('releaseNotes.empty')}
                    </Typography.Text>
                )}

                {releases.map(({version, notes}) => (
                    <Typography
                        key={version}
                        className={style.release}
                    >
                        {releases.length > 1 && (
                            <Typography.Title level={5}>
                                {t('releaseNotes.version', {version})}
                            </Typography.Title>
                        )}

                        <Markdown options={MARKDOWN_OPTIONS}>
                            {getNotesForLanguage(notes, i18n.language)}
                        </Markdown>
                    </Typography>
                ))}
            </Skeleton>
        </EnhancedModal>
    );
};

export default ReleaseNotesModal;
