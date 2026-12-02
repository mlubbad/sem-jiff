module Quill
  class Page
    def initialize(title, body)
      @title = title
      @body = body
    end

    def word_count
      @body.split(/\s+/).reject(&:empty?).length
    end

    def headline
      "#{@title} (#{word_count} words)"
    end

    def slug
      cleaned = @title.downcase.strip
      cleaned = cleaned.gsub(/[^a-z0-9]+/, "-")
      cleaned.gsub(/^-|-$/, "")
    end
  end

  def self.render_all(pages)
    lines = pages.map do |page|
      page.headline
    end
    lines.join("\n")
  end
end
