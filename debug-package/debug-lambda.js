// Debug Lambda handler to see what event format we're getting
module.exports.handler = async (event, context) => {
    console.log('=== LAMBDA EVENT DEBUG ===');
    console.log('Event:', JSON.stringify(event, null, 2));
    console.log('Context:', JSON.stringify(context, null, 2));
    console.log('=== END DEBUG ===');
    
    return {
        statusCode: 200,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': 'https://syzygyx.github.io',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
        },
        body: JSON.stringify({ 
            message: 'Debug successful',
            eventType: event.requestContext ? 'API Gateway' : 'Function URL',
            hasRawPath: !!event.rawPath,
            hasHttpMethod: !!event.httpMethod,
            hasRequestContext: !!event.requestContext
        })
    };
};