const _ = require('lodash/fp')

function buildUriForAlias (functionAlias, isStreaming) {
  const lambdaPathVersion = isStreaming ? '2021-11-15' : '2015-03-31'
  const invocationPath = isStreaming ? '/response-streaming-invocations' : '/invocations'
  const aliasArn = [
    'arn:',
    { Ref: 'AWS::Partition' },
    ':apigateway:',
    { Ref: 'AWS::Region' },
    `:lambda:path/${lambdaPathVersion}/functions/`,
    { Ref: functionAlias },
    invocationPath
  ]
  return { 'Fn::Join': ['', aliasArn] }
}

function buildV2UriForAlias (functionAlias) {
  const aliasArn = [
    'arn:',
    { Ref: 'AWS::Partition' },
    ':apigateway:',
    { Ref: 'AWS::Region' },
    ':lambda:path/2015-03-31/functions/',
    { Ref: functionAlias },
    '/invocations'
  ]
  return { 'Fn::Join': ['', aliasArn] }
}

function replaceV2IntegrationUriWithAlias (apiGatewayMethod, functionAlias) {
  const aliasUri = buildV2UriForAlias(functionAlias)
  const newMethod = _.set('Properties.IntegrationUri', aliasUri, apiGatewayMethod)
  return newMethod
}

function replaceMethodUriWithAlias (apiGatewayMethod, functionAlias) {
  const transferMode = _.getOr('', 'Properties.Integration.ResponseTransferMode', apiGatewayMethod)
  const usesStreaming = transferMode.toUpperCase() === 'STREAM'
  const aliasUri = buildUriForAlias(functionAlias, usesStreaming)
  const newMethod = _.set('Properties.Integration.Uri', aliasUri, apiGatewayMethod)
  return newMethod
}

function replaceV2AuthorizerUriWithAlias (apiGatewayMethod, functionAlias) {
  const aliasUri = buildV2UriForAlias(functionAlias)
  const newMethod = _.set('Properties.AuthorizerUri', aliasUri, apiGatewayMethod)
  return newMethod
}

const ApiGateway = {
  replaceV2IntegrationUriWithAlias,
  replaceMethodUriWithAlias,
  replaceV2AuthorizerUriWithAlias
}

module.exports = ApiGateway
