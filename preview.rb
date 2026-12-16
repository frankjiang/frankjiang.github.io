require "net/http"
require "webrick"

server = WEBrick::HTTPServer.new(
  BindAddress: "127.0.0.1",
  Port: 4173,
  DocumentRoot: __dir__,
  RequestCallback: ->(_request, response) { response["Cache-Control"] = "no-store" }
)

# OSS allows frankjiang.github.io. Forward only the published HLS tracks for local preview.
films = {
  "abotworld" => ["abot-world-0-5/launch/en", %w[360p 540p 720p 1080p 1440p audio-1]],
  "fantasyworld" => ["fantasy-world-20261214/film", %w[360p 480p audio-1]],
  "fantasytalking" => ["fantasy-talking/film", %w[v1/360p v1/720p v1/1080p v1/audio-1]]
}

server.mount_proc("/_preview") do |request, response|
  raise WEBrick::HTTPStatus::MethodNotAllowed unless %w[GET HEAD].include?(request.request_method)
  name, _, path = request.path_info.delete_prefix("/").partition("/")
  folder, tracks = films.fetch(name) { raise WEBrick::HTTPStatus::NotFound }
  track, _, file = path.rpartition("/")
  unless path == "master.m3u8" || (tracks.include?(track) && /\A(?:index\.m3u8|init\.mp4|seg\d+\.m4s)\z/.match?(file))
    raise WEBrick::HTTPStatus::NotFound
  end

  uri = URI("https://amap-cvlab.oss-cn-zhangjiakou.aliyuncs.com/github/#{folder}/#{path}")
  upstream_request = request.request_method == "HEAD" ? Net::HTTP::Head.new(uri) : Net::HTTP::Get.new(uri)
  upstream_request["Range"] = request["Range"] if request["Range"]
  upstream = Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 5, read_timeout: 15) do |http|
    http.request(upstream_request)
  end

  response.status = upstream.code.to_i
  %w[Content-Type Content-Length Content-Range Accept-Ranges].each do |name|
    response[name] = upstream[name] if upstream[name]
  end
  response.body = upstream.body.to_s
rescue Net::OpenTimeout, Net::ReadTimeout, SocketError, SystemCallError, OpenSSL::SSL::SSLError => error
  server.logger.warn("#{name} preview request failed: #{error.message}")
  raise WEBrick::HTTPStatus::BadGateway
end

%w[INT TERM].each { |signal| trap(signal) { server.shutdown } }
server.start
