import {ENUM_NAME_PATTERN} from '../consts.mjs';

export const enumColumnRule = {
    meta: {
        type: 'layout',
        fixable: 'code',
        schema: [],
    },
    create: context => ({
        VariableDeclarator: node => {
            const {id, init} = node;
            const isEnumPattern = id.type === 'ObjectPattern' && init?.type === 'Identifier' && ENUM_NAME_PATTERN.test(init.name);

            if (!isEnumPattern || id.properties.length < 3) {
                return;
            }

            const lines = [
                id.loc.start.line,
                ...id.properties.map(property => property.loc.start.line),
                id.loc.end.line,
            ];

            const isColumn = lines.every((line, index) => index === 0 || line > lines[index - 1]);

            if (isColumn) {
                return;
            }

            const indent = ' '.repeat(node.parent.loc.start.column);
            const fields = id.properties.map(property => `${indent}    ${context.sourceCode.getText(property)},`);

            context.report({
                node: id,
                message: 'Put each of 3 or more enum members on its own line',
                fix: fixer => fixer.replaceText(id, `{\n${fields.join('\n')}\n${indent}}`),
            });
        },
    }),
};
